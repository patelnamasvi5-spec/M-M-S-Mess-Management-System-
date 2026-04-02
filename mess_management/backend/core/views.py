from rest_framework import generics, status
from decimal import Decimal
from datetime import date, timedelta
from rest_framework.response import Response
from django.db.models import Count, IntegerField
from django.db.models.functions import Cast, Substr
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from django.contrib.auth.models import User
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .serializers import (
    FeedbackSerializer, StudentProfileSerializer, PaymentSerializer, BillSerializer,
    MenuItemSerializer, MealConfirmationSerializer, PenaltySerializer, StudentRegistrationSerializer,
    UserSerializer, AttendanceSerializer, LeaveSerializer, PlanDeductionSerializer,
    AdminStudentRegistrationSerializer
)
from .models import (
    StudentProfile, Leave, Feedback, Payment, Bill, 
    WeeklyMenu, MenuItem, InventoryItem, InventoryLog, Attendance,
    VotingCandidate, Vote, MealConfirmation, Penalty, PasswordResetToken, PlanDeduction
)
import uuid
from django.utils import timezone
from datetime import date, timedelta, datetime
today = date.today()

class BackendWelcomeView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        return Response({"status": "Backend is running", "api_root": "/api/"})

class RegisterStudentView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            print(f"DEBUG: Register Request Data: {request.data}")
            serializer = StudentRegistrationSerializer(data=request.data)
            if serializer.is_valid():
                student = serializer.save()
                return Response({
                    "message": "Student registered successfully",
                    "username": student.user.username
                }, status=status.HTTP_201_CREATED)
            print(f"DEBUG: Serializer Errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            import traceback
            traceback.print_exc()
            print(f"CRITICAL ERROR in RegisterStudentView: {e}")
            return Response({
                "error": "Internal Server Error", 
                "details": str(e),
                "trace": traceback.format_exc()
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class CustomLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)

        if user:
            refresh = RefreshToken.for_user(user)
            role = 'Admin'
            if hasattr(user, 'studentprofile'):
                role = 'Student'
            
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'role': role,
                'username': user.username
            })
        return Response({"error": "Invalid Credentials"}, status=status.HTTP_401_UNAUTHORIZED)

class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        username = request.data.get('username')
        
        user = None
        if email:
            user = User.objects.filter(email=email).first()
        elif username:
            user = User.objects.filter(username=username).first()
        
        if not user:
            return Response({"error": "User involving this email/username not found."}, status=status.HTTP_404_NOT_FOUND)
        
        # Invalidate old tokens
        PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
        
        # Create new token
        token = str(uuid.uuid4())
        expiry = timezone.now() + timedelta(minutes=30)
        PasswordResetToken.objects.create(user=user, token=token, expires_at=expiry)
        
        # In a real app, send email here. For now, we return it in the response for easy testing.
        return Response({
            "message": "Reset link generated. In production, this would be sent via email.",
            "token": token,
            "link": f"http://localhost:5173/reset-password/{token}"
        }, status=status.HTTP_200_OK)

class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        token = request.data.get('token')
        new_password = request.data.get('new_password')
        
        if not token or not new_password:
            return Response({"error": "Token and new password are required."}, status=status.HTTP_400_BAD_REQUEST)
        
        reset_token = PasswordResetToken.objects.filter(token=token, is_used=False).first()
        if not reset_token or reset_token.is_expired():
            return Response({"error": "Invalid or expired token."}, status=status.HTTP_400_BAD_REQUEST)
        
        user = reset_token.user
        user.set_password(new_password)
        user.save()
        
        reset_token.is_used = True
        reset_token.save()
        
        return Response({"message": "Password updated successfully."}, status=status.HTTP_200_OK)

class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        data = UserSerializer(user).data
        if hasattr(user, 'studentprofile'):
            profile = user.studentprofile
            data['roll_number'] = profile.roll_number
            data['hostel_name'] = profile.hostel_name
            data['room_number'] = profile.room_number
            data['contact_number'] = profile.contact_number
            data['mess_plan'] = profile.mess_plan
            data['allergy_nuts'] = profile.allergy_nuts
            data['allergy_dairy'] = profile.allergy_dairy
            data['allergy_gluten'] = profile.allergy_gluten
            data['allergy_eggs'] = profile.allergy_eggs
            data['allergy_soy'] = profile.allergy_soy
            data['allergy_other'] = profile.allergy_other
            data['role'] = 'Student'
        else:
            data['role'] = 'Admin'
            
        return Response(data)

    def put(self, request):
        try:
            profile = request.user.studentprofile
            profile.hostel_name = request.data.get('hostel_name', profile.hostel_name)
            profile.room_number = request.data.get('room_number', profile.room_number)
            profile.contact_number = request.data.get('contact_number', profile.contact_number)
            
            # Allergies
            profile.allergy_nuts = request.data.get('allergy_nuts', profile.allergy_nuts)
            profile.allergy_dairy = request.data.get('allergy_dairy', profile.allergy_dairy)
            profile.allergy_gluten = request.data.get('allergy_gluten', profile.allergy_gluten)
            profile.allergy_eggs = request.data.get('allergy_eggs', profile.allergy_eggs)
            profile.allergy_soy = request.data.get('allergy_soy', profile.allergy_soy)
            profile.allergy_other = request.data.get('allergy_other', profile.allergy_other)

            profile.save()
            return Response({"message": "Profile updated successfully"})
        except Exception as e:
            return Response({"error": str(e)}, status=400)


from .serializers import WeeklyMenuSerializer

class WeeklyMenuView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        menus = WeeklyMenu.objects.all()
        serializer = WeeklyMenuSerializer(menus, many=True)
        data = serializer.data
        
        # Inject Voting Winner for Sunday Dinner
        try:
            now = timezone.now()
            week_number = int(now.strftime("%Y%W"))
            
            # Find the candidate with the most votes this week
            winner = VotingCandidate.objects.filter(
                vote__week_number=week_number
            ).annotate(
                total_votes=Count('vote')
            ).order_by('-total_votes').first()
            
            if winner:
                for day_menu in data:
                    if day_menu['day'] == 'Sunday' and day_menu['meal_type'] == 'Dinner':
                        # Add a virtual item for the surprise dish
                        day_menu['menu_items'].append({
                            "id": 999,
                            "item_name": f"🎁 Surprise Dish: {winner.name}",
                            "category": "Dinner",
                            "ingredients": "Winner of this week's student vote!",
                            "contains_nuts": False,
                            "contains_dairy": False,
                            "contains_gluten": False,
                            "contains_eggs": False,
                            "contains_soy": False,
                            "is_surprise": True
                        })
        except Exception as e:
            print(f"Error injecting winner: {e}")
            
        return Response(data)

from django.db.models import Sum, F, Count

class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # 1. Total Headcount
        total_students = StudentProfile.objects.count()
        
        # 2. Stock Alerts (Low Inventory)
        low_stock_items = InventoryItem.objects.filter(quantity__lt=F('minimum_level'))
        stock_alerts = [
            f"Low inventory: {i.item_name} ({i.quantity} < {i.minimum_level} {i.unit})" 
            for i in low_stock_items
        ]
        
        # 3. Revenue (Total Paid)
        total_revenue = Payment.objects.aggregate(Sum('amount_paid'))['amount_paid__sum'] or 0
        
        # 4. Recent Activity (Inventory Logs)
        recent_logs = InventoryLog.objects.order_by('-date')[:5]
        activity_feed = [
            {
                "id": l.id,
                "text": f"{l.action_type} {l.quantity_changed} {l.inventory_item.unit} of {l.inventory_item.item_name}",
                "time": l.date.strftime("%I:%M %p, %d %b")
            } for l in recent_logs
        ]

        data = {
            "headcount": total_students,
            "stock_alerts": stock_alerts,
            "revenue": total_revenue,
            "activity_feed": activity_feed,
            "system_status": {
                "pending_leaves": Leave.objects.filter(status='Pending').count(),
                "low_stock_items": InventoryItem.objects.filter(quantity__lt=F('minimum_level')).count(),
                "active_students": StudentProfile.objects.filter(bill__start_date__lte=today, bill__end_date__gte=today, bill__payment_status='Paid').distinct().count(),
                "server_time": datetime.now().strftime("%H:%M:%S")
            }
        }
        return Response(data)

class StudentDashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            student = request.user.studentprofile
            today = date.today()
            
            # Get active plan (paid bill with end_date >= today)
            active_plan = Bill.objects.filter(
                student=student,
                payment_status='Paid',
                end_date__gte=today
            ).order_by('-end_date').first()
            
            # Calculate current payment due (sum of unpaid bills)
            from django.db.models import Sum
            current_payment_due = Bill.objects.filter(
                student=student,
                payment_status='Unpaid'
            ).aggregate(total=Sum('total_amount'))['total'] or 0
            
            # Calculate total paid this year
            total_paid_this_year = Payment.objects.filter(
                bill__student=student,
                payment_date__year=today.year
            ).aggregate(total=Sum('amount_paid'))['total'] or 0
            
            # Prepare current plan data
            current_plan = None
            days_remaining = None
            expiry_warning = False
            progress_data = None
            expiry_status = None
            reminder_message = None
            
            if active_plan:
                # Calculate days from COUNTER, not just dates (Hybrid approach for transition)
                # But User wants "Remaining plan validity (remaining_days > 0)"
                # So we prioritize the counter.
                
                # total_days used for progress bar basis (approximation or from Bill duration)
                total_days = (active_plan.end_date - active_plan.start_date).days
                
                # Real remaining days from Profile
                days_remaining = student.remaining_plan_days
                
                used_days = total_days - days_remaining
                
                # Calculate progress percentage
                progress_percentage = (used_days / total_days * 100) if total_days > 0 else 0
                
                # Determine expiry status and reminder message
                if days_remaining > 7:
                    expiry_status = "safe"
                    expiry_warning = False
                    reminder_message = None
                elif days_remaining == 7:
                    expiry_status = "warning"
                    expiry_warning = True
                    reminder_message = "⏰ Your plan expires in 7 days. Renew soon to avoid disruption!"
                elif days_remaining > 3:
                    expiry_status = "warning"
                    expiry_warning = True
                    reminder_message = f"⏰ Your plan expires in {days_remaining} days. Renew soon!"
                elif days_remaining <= 3 and days_remaining > 0:
                    expiry_status = "urgent"
                    expiry_warning = True
                    reminder_message = f"⚠️ Plan expires in {days_remaining} days. Renew now!"
                elif days_remaining == 0:
                    expiry_status = "critical"
                    expiry_warning = True
                    reminder_message = "🚨 CRITICAL: Plan expired (0 days left)! Renew now!"
                else:
                    expiry_status = "expired"
                    expiry_warning = True
                    reminder_message = "❌ Plan expired. Please renew immediately."
                
                # Progress data
                progress_data = {
                    "total_days": total_days,
                    "used_days": max(0, used_days),
                    "remaining_days": days_remaining,
                    "progress_percentage": round(progress_percentage, 1)
                }
                
                current_plan = {
                    "plan_type": active_plan.get_billing_type_display(),
                    "start_date": active_plan.start_date.strftime("%d %b %Y"),
                    "end_date": active_plan.end_date.strftime("%d %b %Y"),
                    "days_remaining": days_remaining,
                    "plan_amount": float(active_plan.total_amount) if active_plan.total_amount else 0
                }
            
            return Response({
                "current_payment_due": float(current_payment_due),
                "total_paid_this_year": float(total_paid_this_year),
                "current_plan": current_plan,
                "expiry_warning": expiry_warning,
                "expiry_status": expiry_status,
                "reminder_message": reminder_message,
                "progress_data": progress_data
            })
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# from datetime import datetime # Already at top

def get_current_meal():
    now = datetime.now().time()
    
    def time_obj(s):
        return datetime.strptime(s, "%H:%M").time()

    # Breakfast: 07:30 - 10:00
    if time_obj("07:30") <= now <= time_obj("10:00"):
        return "Breakfast"
    # Lunch: 12:30 - 14:30
    elif time_obj("12:30") <= now <= time_obj("14:30"):
        return "Lunch"
    # Dinner: 19:30 - 21:30
    elif time_obj("19:30") <= now <= time_obj("21:30"):
        return "Dinner"
    return None

class StudentBillView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = request.user.studentprofile
            # Return ALL bills so frontend can calculate Totals (Paid/Unpaid)
            bills = Bill.objects.filter(student=profile).order_by('-generated_date')
            data = []
            for b in bills:
                item = {
                    "id": b.id,
                    "total_amount": b.total_amount,
                    "base_amount": b.base_amount,
                    "tax_amount": b.tax_amount,
                    "billing_type": b.billing_type,
                    "start_date": b.start_date.isoformat(),
                    "end_date": b.end_date.isoformat(),
                    "rate_per_meal": b.rate_per_meal,
                    "payment_status": b.payment_status,
                    "generated_date": b.generated_date.isoformat()
                }
                
                # If paid, get payment details
                if b.payment_status == 'Paid':
                    payment = Payment.objects.filter(bill=b).last()
                    if payment:
                        item["transaction_id"] = payment.transaction_id
                        item["payment_mode"] = payment.payment_mode
                        item["payment_date"] = payment.payment_date.isoformat()
                
                data.append(item)
            
            return Response({"bills": data})
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class ProcessPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            bill_id = request.data.get('bill_id')
            payment_mode = request.data.get('payment_mode', 'Online')
            
            profile = request.user.studentprofile
            print(f"DEBUG: ProcessPaymentView - bill_id: {bill_id}, profile_id: {profile.id}")
            
            bill = Bill.objects.get(id=bill_id, student=profile)

            
            if bill.payment_status == 'Paid':
                return Response({"message": "Bill is already paid"}, status=200)

            # Create Payment Record
            Payment.objects.create(
                bill=bill,
                amount_paid=bill.total_amount,
                payment_mode=payment_mode,
                transaction_id=f"TXN-{int(datetime.now().timestamp())}"
            )

            # Update Bill Status
            bill.payment_status = 'Paid'
            bill.save()

            # --- AUTO CONFIRM MEALS ---
            # Create MealConfirmation for every day of the plan
            current_date = bill.start_date
            # Ensure we don't confirm past dates if the bill covers them (optional, but safer to confirm all for record)
            # but usually we confirm from today onwards if bill starts in past? 
            # User said "Payment = meal confirmed automatically". Let's cover the whole bill period.
            
            days_to_confirm = (bill.end_date - bill.start_date).days
            
            # Allow bulk create or loop
            for i in range(days_to_confirm + 1):
                d = bill.start_date + timedelta(days=i)
                MealConfirmation.objects.get_or_create(
                    student=request.user.studentprofile,
                    date=d,
                    defaults={
                        'breakfast': True, 
                        'lunch': True, 
                        'dinner': True,
                        'auto_confirmed': True
                    }
                )

            return Response({"message": "Payment processed successfully! Meals confirmed."}, status=200)
        except Bill.DoesNotExist:
            return Response({"error": "Bill not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class MarkAttendanceView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        roll_number = request.data.get('roll_number')
        meal_type = get_current_meal()
        
        if not meal_type:
            return Response({
                "error": "Access Denied. Mess is currently closed. Attendance can only be marked during meal hours (07:30-10:00, 12:30-14:30, 19:30-21:30)."
            }, status=403)

        try:
            student = StudentProfile.objects.get(roll_number=roll_number)
            
            # 1. CHECK PLAN VALIDITY (Remaining Days)
            if student.remaining_plan_days <= 0:
                 return Response({
                    "error": f"⚠️ No Active Plan. Your mess plan has expired (0 days left). Please renew to mark attendance."
                }, status=403)

            attendance_qs = Attendance.objects.filter(student=student, date=date.today(), meal_type=meal_type)
            if attendance_qs.filter(is_locked=True).exists():
                 return Response({"error": "Attendance record is locked (e.g. Skipped)"}, status=403)
            
            if attendance_qs.filter(status='Present').exists():
                return Response({"message": f"Already marked present for {meal_type}"}, status=200)
            
            # 2. MARK PRESENT & DEDUCT DAY
            att_record, created = Attendance.objects.update_or_create(
                student=student, 
                date=date.today(), 
                meal_type=meal_type, 
                defaults={'status': 'Present', 'ate_meal': False}
            )
            
            # Deduct 1 Day
            student.remaining_plan_days -= 1
            student.save()
            
            # Log Deduction
            PlanDeduction.objects.create(
                student=student,
                attendance=att_record,
                meal_type=meal_type,
                reason="Attendance Marked (Entry)",
                remaining_days_after=student.remaining_plan_days,
                deduction_value=1,
                is_penalty=False
            )
            
            # --- Inventory Deduction Logic ---
            # Simulate consumption of standard items (Rice, Dal, Oil)
            consumption_map = {
                'Rice': 0.2, # 200g
                'Dal Arhar': 0.1, # 100g
                'Oil': 0.05 # 50ml
            }
            for item_name, qty in consumption_map.items():
                try:
                    item = InventoryItem.objects.get(item_name=item_name)
                    item.quantity -= Decimal(str(qty))
                    item.save()
                    InventoryLog.objects.create(
                        inventory_item=item,
                        quantity_changed=qty,
                        action_type='Consumed'
                    )
                except InventoryItem.DoesNotExist:
                    continue

            return Response({
                "message": f"✅ Attendance Marked. 1 Day deducted. {student.remaining_plan_days} days remaining.",
                "remaining_days": student.remaining_plan_days
            }, status=201)
        except StudentProfile.DoesNotExist:
            return Response({"error": "Student not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class AdminPlanDeductionListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated] # Should be Admin
    serializer_class = PlanDeductionSerializer

    def get_queryset(self):
        qs = PlanDeduction.objects.all().order_by('-date')
        
        # Filtering
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        status = self.request.query_params.get('status')
        roll = self.request.query_params.get('roll_number')
        is_penalty = self.request.query_params.get('is_penalty')
        
        if start_date:
            qs = qs.filter(date__gte=start_date)
        if end_date:
            qs = qs.filter(date__lte=end_date)
        if status:
            qs = qs.filter(status=status)
        if roll:
            qs = qs.filter(student__roll_number__icontains=roll)
        if is_penalty is not None:
            is_penalty_bool = is_penalty.lower() == 'true'
            qs = qs.filter(is_penalty=is_penalty_bool)
            
        return qs

class AdminDeductionActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            deduction = PlanDeduction.objects.get(pk=pk)
            action = request.data.get('action') # 'WAIVE'
            
            if action == 'WAIVE' and deduction.status != 'WAIVED':
                deduction.status = 'WAIVED'
                deduction.save()
                
                # Refund Days
                student = deduction.student
                student.remaining_plan_days += deduction.deduction_value
                student.save()
                
                return Response({"message": f"Deduction Waived. {deduction.deduction_value} days refunded."})
            
            return Response({"error": "Invalid action or already waived"}, status=400)
        except PlanDeduction.DoesNotExist:
            return Response({"error": "Deduction not found"}, status=404)

class AdminDeductionStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()
        
        # Penalties Today
        penalties_today = PlanDeduction.objects.filter(date=today, is_penalty=True)
        total_penalties = penalties_today.count()
        total_days_deducted = sum(p.deduction_value for p in penalties_today) # Use Python sum or aggregate
        
        # Usage Today
        usage_today = PlanDeduction.objects.filter(date=today, is_penalty=False).count()
        
        # Pending/Waived Counts (All Time or Today? User implied Today context for some, but Status is useful generally)
        # Let's stick to Today for the prompt "Total Penalties Today"
        
        return Response({
            "total_penalties_today": total_penalties,
            "days_deducted_today": total_days_deducted,
            "usage_today": usage_today
        })

class StudentDeductionListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = PlanDeductionSerializer

    def get_queryset(self):
        return PlanDeduction.objects.filter(student__user=self.request.user).order_by('-date')

class GenerateBillView(APIView):
    permission_classes = [IsAuthenticated] # Should be Admin

    def post(self, request):
        try:
            # Generate bills for all students for the last month
            today = date.today()
            start_of_month = today.replace(day=1) - timedelta(days=30) # Roughly last 30 days
            students = StudentProfile.objects.all()
            
            generated_count = 0
            for student in students:
                # Count 'Present' attendance records in time range
                attendance_count = Attendance.objects.filter(
                    student=student, 
                    date__gte=start_of_month,
                    status='Present'
                ).count()
                
                if attendance_count > 0:
                    bill = Bill.objects.create(
                        student=student,
                        billing_type='Monthly',
                        start_date=start_of_month,
                        total_meals=attendance_count,
                        rate_per_meal=60.00 # Standard rate
                    )
                    generated_count += 1
            
            return Response({"message": f"Generated {generated_count} bills successfully."}, status=201)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class InventoryManagementView(APIView):
    permission_classes = [IsAuthenticated] # Should be Admin

    def get(self, request):
        items = InventoryItem.objects.all()
        data = [
            {
                "id": i.id,
                "name": i.item_name,
                "quantity": i.quantity,
                "unit": i.unit,
                "min_level": i.minimum_level,
                "is_low": i.quantity < i.minimum_level
            } for i in items
        ]
        return Response(data)

    def post(self, request):
        # Add or Remove stock OR Create New Item
        try:
            item_id = request.data.get('item_id')
            
            # --- Case 1: Stock Update (Existing Item) ---
            if item_id:
                qty_input = request.data.get('quantity', 0)
                add_qty = Decimal(str(qty_input))
                item = InventoryItem.objects.get(id=item_id)
                
                item.quantity += add_qty
                item.save()
                
                action = 'Added' if add_qty > 0 else 'Reduced'
                InventoryLog.objects.create(
                    inventory_item=item,
                    quantity_changed=abs(add_qty),
                    action_type=action
                )
                return Response({"message": f"Stock {action.lower()} successfully"})

            # --- Case 2: Create New Item ---
            else:
                item_name = request.data.get('item_name')
                unit = request.data.get('unit')
                quantity = Decimal(str(request.data.get('quantity', 0)))
                min_level = Decimal(str(request.data.get('minimum_level', 10)))
                
                if not item_name or not unit:
                    return Response({"error": "Item Name and Unit are required"}, status=400)
                
                if InventoryItem.objects.filter(item_name__iexact=item_name).exists():
                    return Response({"error": "Item with this name already exists"}, status=400)

                new_item = InventoryItem.objects.create(
                    item_name=item_name,
                    unit=unit,
                    quantity=quantity,
                    minimum_level=min_level
                )
                
                # Log the creation/initial stock
                if quantity > 0:
                    InventoryLog.objects.create(
                        inventory_item=new_item,
                        quantity_changed=quantity,
                        action_type='Added' # Initial stock
                    )
                
                return Response({"message": "New Item added successfully"}, status=201)

        except Exception as e:
            return Response({"error": str(e)}, status=400)

    def delete(self, request, pk=None):
        # Remove item entirely
        try:
            # We might want to pass ID in URL or body. Standard is URL.
            # But the current view doesn't have pk in the URL for this generic view.
            # I will allow passing ID in query params for now or update URL.
            item_id = request.query_params.get('item_id')
            item = InventoryItem.objects.get(id=item_id)
            item.delete()
            return Response({"message": "Item removed from inventory"})
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class LeaveApplicationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # Get my leaves
        leaves = Leave.objects.filter(student=request.user.studentprofile)
        serializer = LeaveSerializer(leaves, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = LeaveSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(student=request.user.studentprofile)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class FeedbackSubmissionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = FeedbackSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(student=request.user.studentprofile)
            return Response({"message": "Feedback submitted successfully"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class StudentAttendanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            # Get last 7 days attendance or current month
            # For simplicity, returning all recent attendance
            attendance = Attendance.objects.filter(student=request.user.studentprofile).order_by('-date')[:30]
            data = [
                {
                    "date": a.date,
                    "meal": a.meal_type,
                    "status": a.status
                } for a in attendance
            ]
            return Response(data)
        except Exception as e:
            return Response([], status=200) # Return empty list on error

class SkipMealView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            profile = request.user.studentprofile
            now = datetime.now()
            hour = now.hour
            
            # Use same logic as frontend for 'Next Meal'
            if hour < 10:
                meal_date, meal_type = date.today(), "Breakfast"
            elif hour < 14:
                meal_date, meal_type = date.today(), "Lunch"
            elif hour < 21:
                meal_date, meal_type = date.today(), "Dinner"
            else:
                meal_date, meal_type = date.today() + timedelta(days=1), "Breakfast"

            # Check for existing locked records (Skips are locked and can only be done BEFORE meal)
            current_meal = get_current_meal()
            if current_meal == meal_type:
                 return Response({"error": f"Too late to skip! {meal_type} has already started."}, status=400)

            attendance, created = Attendance.objects.get_or_create(
                student=profile,
                date=meal_date,
                meal_type=meal_type
            )
            attendance.status = 'Absent'
            attendance.is_locked = True # Locked!
            attendance.save()

            # --- SYNC WITH MEAL CONFIRMATION ---
            # Also update confirmation record so the student's dashboard shows the cancellation (red X)
            from .models import MealConfirmation
            conf, conf_created = MealConfirmation.objects.get_or_create(
                student=profile,
                date=meal_date
            )
            field_map = {'Breakfast': 'breakfast', 'Lunch': 'lunch', 'Dinner': 'dinner'}
            if meal_type in field_map:
                setattr(conf, field_map[meal_type], False)
                conf.save()

            return Response({
                "message": f"Successfully skipped {meal_type} for {meal_date}",
                "meal": meal_type,
                "date": meal_date
            })
        except Exception as e:
            return Response({"error": str(e)}, status=400)
class UpdateBillingPlanView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            profile = request.user.studentprofile
            new_plan = request.data.get('billing_plan')
            
            # Plan configurations: (base_price, duration_days)
            plan_details = {
                'Daily': (150, 1),
                'Weekly': (1000, 7),
                'Monthly': (3500, 30),
                'Semi-Annually': (18000, 180),
                'Annually': (32000, 365)
            }

            if new_plan in plan_details:
                # Update Profile
                profile.mess_plan = new_plan
                profile.save()

                # Generate Bill with Taxes (18% GST)
                base_price, duration = plan_details[new_plan]
                gst_rate = Decimal('0.18')
                tax_amount = (Decimal(str(base_price)) * gst_rate).quantize(Decimal('0.01'))
                
                start_date = date.today()
                
                # Check for existing unpaid bill for this plan to prevent duplicates
                bill = Bill.objects.filter(
                    student=profile,
                    billing_type=new_plan,
                    payment_status='Unpaid'
                ).first()

                if not bill:
                    # APPLY ACCRUED LEAVE DAYS
                    leave_credit = profile.accrued_leave_days
                    total_duration = duration + leave_credit
                    
                    bill = Bill.objects.create(
                        student=profile,
                        billing_type=new_plan,
                        start_date=start_date,
                        end_date=start_date + timedelta(days=total_duration),
                        base_amount=base_price,
                        tax_amount=tax_amount,
                        payment_status='Unpaid'
                    )
                    
                    # Reset accrued days after applying
                    profile.accrued_leave_days = 0
                    profile.save()

                return Response({
                    "message": f"Billing plan updated to {new_plan}!",
                    "bill_id": bill.id,
                    "summary": {
                        "base": float(base_price),
                        "tax": float(tax_amount),
                        "total": float(bill.total_amount)
                    }
                }, status=200)
            
            return Response({"error": "Invalid billing plan"}, status=400)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# --- Admin Specific Views ---

class AdminStudentListView(APIView):
    permission_classes = [IsAuthenticated] # Should be Admin

    def get(self, request):
        students = StudentProfile.objects.annotate(
            roll_num_int=Cast(Substr('roll_number', 3), IntegerField())
        ).order_by('roll_num_int')
        serializer = StudentProfileSerializer(students, many=True)
        return Response(serializer.data)

    def delete(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
            
        student_id = request.query_params.get('student_id')
        if not student_id:
            return Response({"error": "Student ID required"}, status=400)
            
        try:
            student = StudentProfile.objects.get(id=student_id)
            user = student.user
            student.delete()
            user.delete() # Also delete the User account
            return Response({"message": "Student removed successfully"})
        except StudentProfile.DoesNotExist:
            return Response({"error": "Student not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class AdminLeaveListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    queryset = Leave.objects.all().order_by('-from_date')
    serializer_class = LeaveSerializer

class AdminLeaveActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            leave = Leave.objects.get(pk=pk)
            status_val = request.data.get('status')
            if status_val in ['Approved', 'Rejected']:
                # Calculate leave days if approved
                if status_val == 'Approved' and leave.status != 'Approved':
                    delta = (leave.to_date - leave.from_date).days + 1
                    student_prof = leave.student
                    student_prof.accrued_leave_days += max(0, delta)
                    student_prof.save()
                
                leave.status = status_val
                leave.save()
                return Response({"message": f"Leave {status_val}"})
            return Response({"error": "Invalid status"}, status=400)
        except Leave.DoesNotExist:
            return Response({"error": "Leave not found"}, status=404)

class AdminFeedbackListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    queryset = Feedback.objects.all().order_by('-date')
    serializer_class = FeedbackSerializer

class AdminFeedbackActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            feedback = Feedback.objects.get(pk=pk)
            feedback.status = 'Resolved'
            feedback.save()
            return Response({"message": "Feedback resolved"})
        except Feedback.DoesNotExist:
            return Response({"error": "Feedback not found"}, status=404)

class AdminPaymentListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    queryset = Payment.objects.all().order_by('-payment_date')
    serializer_class = PaymentSerializer

class AdminAttendanceListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        date_str = request.query_params.get('date', today.isoformat())
        meal_type = request.query_params.get('meal_type', 'Lunch')
        
        # Only show students who have a paid plan active for this date
        students = StudentProfile.objects.filter(
            bill__start_date__lte=date_str,
            bill__end_date__gte=date_str,
            bill__payment_status='Paid'
        ).annotate(
            roll_num_int=Cast(Substr('roll_number', 3), IntegerField())
        ).order_by('roll_num_int').distinct()

        attendance_records = Attendance.objects.filter(date=date_str, meal_type=meal_type)
        attendance_map = {a.student.id: (a.status, a.is_locked) for a in attendance_records}
        
        # Check for approved leaves for this date
        leaves = Leave.objects.filter(from_date__lte=date_str, to_date__gte=date_str, status='Approved')
        leave_student_ids = set(leaves.values_list('student_id', flat=True))

        # --- DYNAMIC SKIP CHECK ---
        # Fetch meal cancellations from MealConfirmation to reflect manually skipped meals
        from .models import MealConfirmation
        confs = MealConfirmation.objects.filter(date=date_str)
        field_map = {'Breakfast': 'breakfast', 'Lunch': 'lunch', 'Dinner': 'dinner'}
        field_name = field_map.get(meal_type, 'lunch')
        # Only include if record is False (Cancelled)
        cancelled_student_ids = set(confs.filter(**{field_name: False}).values_list('student_id', flat=True))

        data = []
        for s in students:
            status, is_locked = attendance_map.get(s.id, ('Expected', False))
            
            # --- OVERRIDE WITH SKIP STATUS ---
            if s.id in cancelled_student_ids:
                status = 'Absent'
                is_locked = True
            
            # If on approved leave, override status to 'On Leave' and lock it
            if s.id in leave_student_ids:
                status = 'On Leave'
                is_locked = True

            data.append({
                "student_id": s.id,
                "roll_number": s.roll_number,
                "student_name": s.user.username,
                "status": status,
                "is_locked": is_locked
            })
        return Response(data)

    def post(self, request):
        student_id = request.data.get('student_id')
        status_val = request.data.get('status')
        date_str = request.data.get('date', today.isoformat())
        meal_type = request.data.get('meal_type', 'Lunch')
        
        if not (student_id and status_val and date_str and meal_type):
            return Response({"error": "Missing parameters"}, status=400)
            
        try:
            student = StudentProfile.objects.get(id=student_id)
            
            # WINDOW CHECK: Admins can mark past/today but NOT future
            # If today, must be within the meal's window
            if date_str == today.isoformat():
                current_meal = get_current_meal()
                if current_meal != meal_type:
                    return Response({"error": f"Attendance for {meal_type} can only be marked during its meal window."}, status=403)

            attendance, created = Attendance.objects.get_or_create(
                student=student, 
                date=date_str, 
                meal_type=meal_type
            )
            
            if attendance.is_locked:
                return Response({"error": "This record is locked (Skipped) and cannot be edited."}, status=403)

            was_present = (attendance.status == 'Present')
            attendance.status = status_val
            attendance.save()

            # Deduct inventory ONLY if toggled to Present for the first time
            if status_val == 'Present' and not was_present:
                 consumption_map = {'Rice': 0.2, 'Dal Arhar': 0.1, 'Oil': 0.05}
                 for item_name, qty in consumption_map.items():
                    try:
                        item = InventoryItem.objects.get(item_name=item_name)
                        item.quantity -= Decimal(str(qty))
                        item.save()
                        InventoryLog.objects.create(
                            inventory_item=item,
                            quantity_changed=qty,
                            action_type='Consumed'
                        )
                    except InventoryItem.DoesNotExist:
                        continue

            return Response({"message": "Attendance updated"})
        except Exception as e:
            return Response({"error": str(e)}, status=400)

from django.utils import timezone
from .models import VotingCandidate, Vote
from .serializers import VotingCandidateSerializer, VoteSerializer

class VotingCandidateListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        now = timezone.now()
        # Week number format: YYYYWW
        week_number = int(now.strftime("%Y%W"))
        
        candidates = VotingCandidate.objects.filter(is_active=True)
        serializer = VotingCandidateSerializer(candidates, many=True)
        
        # Check if user has already voted this week
        has_voted = Vote.objects.filter(student=request.user, week_number=week_number).exists()
        
        return Response({
            "candidates": serializer.data,
            "has_voted": has_voted,
            "week_number": week_number
        })

    def post(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
        
        serializer = VotingCandidateSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

class CastVoteView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        candidate_id = request.data.get('candidate_id')
        now = timezone.now()
        week_number = int(now.strftime("%Y%W"))

        if Vote.objects.filter(student=request.user, week_number=week_number).exists():
            return Response({"error": "You have already voted this week!"}, status=400)

        try:
            candidate = VotingCandidate.objects.get(id=candidate_id, is_active=True)
            Vote.objects.create(student=request.user, candidate=candidate, week_number=week_number)
            return Response({"message": "Vote cast successfully! 🎉"})
        except VotingCandidate.DoesNotExist:
            return Response({"error": "Invalid candidate"}, status=400)

class AllergyReportView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
        
        students = StudentProfile.objects.all()
        report = {
            "nuts": students.filter(allergy_nuts=True).count(),
            "dairy": students.filter(allergy_dairy=True).count(),
            "gluten": students.filter(allergy_gluten=True).count(),
            "eggs": students.filter(allergy_eggs=True).count(),
            "soy": students.filter(allergy_soy=True).count(),
            "detailed_list": []
        }
        
        for s in students:
            allergies = []
            if s.allergy_nuts: allergies.append("Nuts")
            if s.allergy_dairy: allergies.append("Dairy")
            if s.allergy_gluten: allergies.append("Gluten")
            if s.allergy_eggs: allergies.append("Eggs")
            if s.allergy_soy: allergies.append("Soy")
            if s.allergy_other: allergies.append(f"Other: {s.allergy_other}")
            
            if allergies:
                report["detailed_list"].append({
                    "name": s.user.username,
                    "roll": s.roll_number,
                    "allergies": ", ".join(allergies)
                })
        
        return Response(report)

class AdminMenuItemCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
        
        day = request.data.get('day')
        category = request.data.get('category')
        
        # Create or update MenuItem
        item_serializer = MenuItemSerializer(data=request.data)
        if item_serializer.is_valid():
            menu_item = item_serializer.save()
            
            # Link to WeeklyMenu for the specified day and category
            if day and category:
                weekly_menu, created = WeeklyMenu.objects.get_or_create(day=day, meal_type=category)
                weekly_menu.menu_items.add(menu_item)
                
            return Response(item_serializer.data, status=201)
        return Response(item_serializer.errors, status=400)

    def delete(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)
            
        # Try to get from data (body) or query_params
        try:
            data = request.data if isinstance(request.data, dict) else {}
        except:
            data = {}
            
        item_id = data.get('item_id') or request.query_params.get('item_id')
        day = data.get('day') or request.query_params.get('day')
        category = data.get('category') or request.query_params.get('category')
        
        if not item_id:
            return Response({"error": "Missing 'item_id' parameter"}, status=400)
        if not day:
            return Response({"error": "Missing 'day' parameter"}, status=400)
        if not category:
            return Response({"error": "Missing 'category' parameter"}, status=400)
            
        try:
            weekly_menu = WeeklyMenu.objects.get(day=day, meal_type=category)
            menu_item = MenuItem.objects.get(id=item_id)
            
            if menu_item in weekly_menu.menu_items.all():
                weekly_menu.menu_items.remove(menu_item)
                menu_item.delete()  # Clean up the item as well
                return Response({"message": "Item removed successfully"})
            else:
                return Response({"error": "Item not found in this menu segment"}, status=404)
        except WeeklyMenu.DoesNotExist:
            return Response({"error": "Menu segment not found"}, status=404)
        except MenuItem.DoesNotExist:
            return Response({"error": "Menu item not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class AdminHeadcountStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)

        # Filter for ACTIVE PAID STUDENTS
        date_str = today.isoformat()
        total_students = StudentProfile.objects.filter(
            bill__start_date__lte=today,
            bill__end_date__gte=today,
            bill__payment_status='Paid'
        ).distinct().count()
        
        # --- 1. Today's Forecast ---
        forecast = {}
        for meal in ['Breakfast', 'Lunch', 'Dinner']:
            # Students on approved leave today (must also be paid students to matter)
            on_leave_count = StudentProfile.objects.filter(
                leave__from_date__lte=today, 
                leave__to_date__gte=today, 
                leave__status='Approved',
                bill__start_date__lte=today,
                bill__end_date__gte=today,
                bill__payment_status='Paid'
            ).distinct().count()

            # Students who explicitly skipped (Absent) for this meal (and are paid)
            skipped_count = Attendance.objects.filter(
                date=today, 
                meal_type=meal, 
                status='Absent',
                student__bill__start_date__lte=today,
                student__bill__end_date__gte=today,
                student__bill__payment_status='Paid'
            ).count()

            # Accurate Unavailable Count (Paid students who are either on leave or skipped)
            unavailable_ids = set(
                StudentProfile.objects.filter(
                    leave__from_date__lte=today, 
                    leave__to_date__gte=today, 
                    leave__status='Approved',
                    bill__start_date__lte=today,
                    bill__end_date__gte=today,
                    bill__payment_status='Paid'
                ).values_list('id', flat=True)
            )
            skipped_ids = set(
                Attendance.objects.filter(
                    date=today, 
                    meal_type=meal, 
                    status='Absent',
                    student__bill__start_date__lte=today,
                    student__bill__end_date__gte=today,
                    student__bill__payment_status='Paid'
                ).values_list('student__id', flat=True)
            )
            
            unavailable_count = len(unavailable_ids.union(skipped_ids))
            
            forecast[meal] = max(0, total_students - unavailable_count)

        # --- 2. History (Last 7 Days) ---
        history = []
        for i in range(7):
            d = today - timedelta(days=i)
            day_stats = {"date": d.isoformat(), "stats": {}}
            for meal in ['Breakfast', 'Lunch', 'Dinner']:
                present_count = Attendance.objects.filter(
                    date=d, 
                    meal_type=meal, 
                    status='Present'
                ).count()
                day_stats["stats"][meal] = present_count
            history.append(day_stats)

        return Response({
            "forecast": forecast,
            "actual_present": {
                meal: Attendance.objects.filter(date=today, meal_type=meal, status='Present').count()
                for meal in ['Breakfast', 'Lunch', 'Dinner']
            },
            "history": history,
            "total_students": total_students
        })

class AdminMealHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=403)

        attendance_data = Attendance.objects.filter(status='Present').values('date', 'meal_type').annotate(count=Count('id'))
        
        history_map = {}
        
        for record in attendance_data:
            d = record['date'].isoformat()
            meal = record['meal_type']
            count = record['count']
            
            if d not in history_map:
                history_map[d] = {
                    'date': d,
                    'Breakfast': 0,
                    'Lunch': 0,
                    'Dinner': 0,
                    'Total': 0
                }
            
            history_map[d][meal] = count
            history_map[d]['Total'] += count
            
        sorted_history = sorted(history_map.values(), key=lambda x: x['date'], reverse=True)
        
        return Response(sorted_history)

class DeleteUnpaidBillView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            bill = Bill.objects.get(pk=pk, student=request.user.studentprofile)
            if bill.payment_status == 'Paid':
                return Response({"error": "Cannot delete a paid bill"}, status=400)
            
            bill.delete()
            return Response({"message": "Bill removed successfully"}, status=200)
        except Bill.DoesNotExist:
            return Response({"error": "Bill not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# --- New Confirmation & Penalty Views ---

class MealConfirmationView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = date.today()
        profile = request.user.studentprofile
        # Show next 30 days to cover monthly plan view
        end_date = today + timedelta(days=30)
        
        # Determine if the student has an active plan
        has_active_plan = profile.remaining_plan_days > 0
        
        confs = MealConfirmation.objects.filter(
            student=profile,
            date__range=[today, end_date]
        ).order_by('date')
        
        # Create a map of existing explicit records (which might be cancellations)
        conf_map = {c.date.isoformat(): c for c in confs}
        
        data = []
        for i in range(31): # Today and next 30 days
            d = today + timedelta(days=i)
            d_str = d.isoformat()
            
            if d_str in conf_map:
                serializer = MealConfirmationSerializer(conf_map[d_str])
                data.append(serializer.data)
            else:
                # No record exists. Auto-confirm if plan is active
                data.append({
                    "date": d_str,
                    "breakfast": has_active_plan,
                    "lunch": has_active_plan,
                    "dinner": has_active_plan,
                    "auto_confirmed": True,
                    "student_roll": profile.roll_number
                })
                
        return Response(data)

    def post(self, request):
        try:
            profile = request.user.studentprofile
            date_str = request.data.get('date')
            meal_type = request.data.get('meal_type') # 'Breakfast', 'Lunch', 'Dinner'
            # We ignore 'is_confirmed' from user because they can only CANCEL (set to False)
            # The UI might send false, but we enforce it here.
            
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            
            meal_times = {
                'Breakfast': "07:30",
                'Lunch': "12:30",
                'Dinner': "19:30"
            }
            
            if meal_type not in meal_times:
                return Response({"error": "Invalid meal type"}, status=400)
            
            # CUT-OFF CHECK
            meal_time_str = meal_times[meal_type]
            meal_datetime = datetime.combine(target_date, datetime.strptime(meal_time_str, "%H:%M").time())
            
            if datetime.now() > (meal_datetime - timedelta(hours=2)):
                 return Response({
                     "error": f"Cancellation for {meal_type} on {date_str} is locked. Cut-off was 2 hours before the meal."
                 }, status=403)

            # GET RECORD
            conf, created = MealConfirmation.objects.get_or_create(
                student=profile,
                date=target_date
            )
            
            # STRICT LOGIC: Can only turn OFF (Cancel)
            field_map = {
                'Breakfast': 'breakfast',
                'Lunch': 'lunch',
                'Dinner': 'dinner'
            }
            field_name = field_map[meal_type]
            
            current_status = getattr(conf, field_name)
            
            if current_status is False:
                # Already cancelled. User cannot re-enable.
                return Response({"error": "You cannot re-enable a cancelled meal."}, status=400)
            
            # Proceed to Cancel
            setattr(conf, field_name, False)
            conf.save()
            
            # --- SYNC WITH ATTENDANCE ---
            # Automatically mark as ABSENT and LOCK the record so student shows up correctly in admin
            from .models import Attendance
            attendance, att_created = Attendance.objects.get_or_create(
                student=profile,
                date=target_date,
                meal_type=meal_type
            )
            attendance.status = 'Absent'
            attendance.is_locked = True
            attendance.save()
            
            return Response({
                "message": f"Meal {meal_type} on {date_str} cancelled.",
                "status": "Cancelled"
            })
        except Exception as e:
            return Response({"error": str(e)}, status=400)

class AdminConfirmationStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        target_date_str = request.query_params.get('date', date.today().isoformat())
        target_date = date.fromisoformat(target_date_str)
        
        # 1. Count Total Students with an active plan for this date
        # Ideally we should check if remaining_plan_days > 0, 
        # but for specific date stats, we look for those who have a paid bill covering this date.
        active_students = StudentProfile.objects.filter(
            remaining_plan_days__gt=0
        ).count()
        
        # 2. Count Cancellations for this date
        # Explicit cancellations are stored as False in MealConfirmation
        confs = MealConfirmation.objects.filter(date=target_date)
        
        cancellations = {
            'breakfast': confs.filter(breakfast=False).count(),
            'lunch': confs.filter(lunch=False).count(),
            'dinner': confs.filter(dinner=False).count(),
        }
        
        # 3. Forecast = Active - Cancelled
        result = {
            "Breakfast": max(0, active_students - cancellations['breakfast']),
            "Lunch": max(0, active_students - cancellations['lunch']),
            "Dinner": max(0, active_students - cancellations['dinner'])
        }
        
        return Response(result)

class PenaltyListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.is_staff:
            penalties = Penalty.objects.all().order_by('-created_at')
        else:
            penalties = Penalty.objects.filter(student=request.user.studentprofile).order_by('-created_at')
        
        serializer = PenaltySerializer(penalties, many=True)
        return Response(serializer.data)

class MarkPenaltyPaidView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            penalty = Penalty.objects.get(pk=pk)
            penalty.is_paid = True
            penalty.save()
            return Response({"message": "Penalty marked as paid"})
        except Penalty.DoesNotExist:
            return Response({"error": "Penalty not found"}, status=404)

class TriggerWastagePenaltyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        target_date = request.data.get('date', date.today().isoformat())
        meal_type = request.data.get('meal_type')
        
        if not meal_type:
            return Response({"error": "Meal type required"}, status=400)
            
        confirmed_students = MealConfirmation.objects.filter(
            date=target_date,
            meal_type=meal_type,
            is_confirmed=True
        ).values_list('student', flat=True)
        
        present_students = Attendance.objects.filter(
            date=target_date,
            meal_type=meal_type,
            status='Present'
        ).values_list('student', flat=True)
        
        absent_count = 0
        for student_id in confirmed_students:
            if student_id not in present_students:
                student = StudentProfile.objects.get(id=student_id)
                Penalty.objects.get_or_create(
                    student=student,
                    date=target_date,
                    meal_type=meal_type,
                    penalty_type='Wastage',
                    defaults={'amount': 50.00}
                )
                absent_count += 1
                
        return Response({"message": f"Wastage check complete. {absent_count} penalties generated."})

    serializer_class = PlanDeductionSerializer

class AdminRegisterStudentView(APIView):
    permission_classes = [IsAuthenticated] # Should verify is_staff in handle

    def post(self, request):
        if not request.user.is_staff:
            return Response({"error": "Admin access required"}, status=status.HTTP_403_FORBIDDEN)
            
        serializer = AdminStudentRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                student = serializer.save()
                return Response({
                    "message": "Student registered successfully",
                    "username": student.user.username
                }, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
