from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from django.contrib.auth.models import User

# Import models carefully
from . import models

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    payment_status = serializers.SerializerMethodField()

    class Meta:
        model = models.StudentProfile
        fields = [
            'id', 'user', 'roll_number', 'hostel_name', 'room_number', 
            'contact_number', 'mess_plan', 'joining_date', 'remaining_plan_days',
            'payment_status', 'allergy_nuts', 'allergy_dairy', 'allergy_gluten', 
            'allergy_eggs', 'allergy_soy', 'allergy_other'
        ]

    def get_payment_status(self, obj):
        return "Paid" if obj.remaining_plan_days > 0 else "Unpaid"

class StudentRegistrationSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    email = serializers.EmailField(
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(write_only=True)
    roll_number = serializers.CharField(
        validators=[UniqueValidator(queryset=models.StudentProfile.objects.all())]
    )
    hostel_name = serializers.CharField()
    room_number = serializers.CharField()
    contact_number = serializers.CharField(required=False, allow_blank=True)
    mess_plan = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = models.StudentProfile
        fields = [
            'username', 'email', 'password', 'roll_number', 'hostel_name', 'room_number', 
            'contact_number', 'mess_plan', 'allergy_nuts', 'allergy_dairy', 
            'allergy_gluten', 'allergy_eggs', 'allergy_soy', 'allergy_other'
        ]

    def create(self, validated_data):
        user_data = {
            'username': validated_data.pop('username'),
            'email': validated_data.pop('email'),
            'password': validated_data.pop('password'),
        }
        user = User.objects.create_user(**user_data)
        student_profile = models.StudentProfile.objects.create(user=user, **validated_data)
        return student_profile

class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.MenuItem
        fields = [
            'id', 'item_name', 'category', 'price', 'ingredients',
            'contains_nuts', 'contains_dairy', 'contains_gluten', 
            'contains_eggs', 'contains_soy'
        ]

class WeeklyMenuSerializer(serializers.ModelSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = models.WeeklyMenu
        fields = ['day', 'meal_type', 'menu_items']

class LeaveSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    student_name = serializers.CharField(source='student.user.username', read_only=True)
    
    class Meta:
        model = models.Leave
        fields = ['id', 'student_roll', 'student_name', 'from_date', 'to_date', 'reason', 'status']

class FeedbackSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    
    class Meta:
        model = models.Feedback
        fields = ['id', 'student_roll', 'message', 'rating', 'status', 'date']

class BillSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    
    class Meta:
        model = models.Bill
        fields = ['id', 'student_roll', 'billing_type', 'start_date', 'end_date', 'total_meals', 'rate_per_meal', 'total_amount', 'payment_status', 'generated_date']

class PaymentSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='bill.student.roll_number', read_only=True)
    bill_id = serializers.IntegerField(source='bill.id', read_only=True)
    
    class Meta:
        model = models.Payment
        fields = ['id', 'bill_id', 'student_roll', 'amount_paid', 'payment_date', 'payment_mode', 'transaction_id']

class AttendanceSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    student_name = serializers.CharField(source='student.user.username', read_only=True)
    
    class Meta:
        model = models.Attendance
        fields = ['id', 'student_roll', 'student_name', 'date', 'meal_type', 'status']

class VotingCandidateSerializer(serializers.ModelSerializer):
    vote_count = serializers.SerializerMethodField()

    class Meta:
        model = models.VotingCandidate
        fields = ['id', 'name', 'image_url', 'is_active', 'vote_count']

    def get_vote_count(self, obj):
        return models.Vote.objects.filter(candidate=obj).count()

class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Vote
        fields = ['id', 'student', 'candidate', 'week_number', 'voted_at']
        read_only_fields = ['student', 'voted_at']

class MealConfirmationSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    
    class Meta:
        model = models.MealConfirmation
        fields = ['id', 'student_roll', 'date', 'breakfast', 'lunch', 'dinner', 'auto_confirmed', 'confirmed_at']

class PenaltySerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    student_name = serializers.CharField(source='student.user.username', read_only=True)

    class Meta:
        model = models.Penalty
        fields = ['id', 'student_roll', 'student_name', 'date', 'meal_type', 'penalty_type', 'amount', 'is_paid', 'created_at']

class PlanDeductionSerializer(serializers.ModelSerializer):
    student_roll = serializers.CharField(source='student.roll_number', read_only=True)
    student_name = serializers.CharField(source='student.user.username', read_only=True)
    
    class Meta:
        model = models.PlanDeduction
        fields = ['id', 'student_roll', 'student_name', 'date', 'meal_type', 'reason', 'remaining_days_after', 'deduction_value', 'is_penalty', 'status']

class AdminStudentRegistrationSerializer(serializers.Serializer):
    # Basic Details
    username = serializers.CharField(validators=[UniqueValidator(queryset=User.objects.all())])
    email = serializers.EmailField(required=False, allow_blank=True)
    roll_number = serializers.CharField(validators=[UniqueValidator(queryset=models.StudentProfile.objects.all())])
    hostel_name = serializers.CharField()
    room_number = serializers.CharField()
    contact_number = serializers.CharField(required=False, allow_blank=True)
    
    # Credentials
    password = serializers.CharField(write_only=True)
    
    # Mess Plan Details
    mess_plan = serializers.ChoiceField(choices=[('Monthly', 'Monthly'), ('Weekly', 'Weekly'), ('Custom', 'Custom')])
    billing_type = serializers.CharField() # Daily, Weekly, Monthly etc.
    start_date = serializers.DateField()
    
    # Initial Status
    is_active = serializers.BooleanField(default=True)
    payment_status = serializers.ChoiceField(choices=[('Paid', 'Paid'), ('Unpaid', 'Unpaid')], default='Unpaid')

    # Meal Preferences
    prefers_breakfast = serializers.BooleanField(default=True)
    prefers_lunch = serializers.BooleanField(default=True)
    prefers_dinner = serializers.BooleanField(default=True)

    def validate_password(self, value):
        import re
        if len(value) < 8:
            raise serializers.ValidationError("Password must be at least 8 characters long.")
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")
        if not re.search(r'[a-z]', value):
            raise serializers.ValidationError("Password must contain at least one lowercase letter.")
        if not re.search(r'\d', value):
            raise serializers.ValidationError("Password must contain at least one digit.")
        if not re.search(r'[!@#$%^&*()_.,.?":{}|<>]', value):
            raise serializers.ValidationError("Password must contain at least one special character.")
        return value

    def create(self, validated_data):
        from django.db import transaction
        from .models import StudentProfile, Bill
        
        with transaction.atomic():
            # Create User
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                password=validated_data['password']
            )
            
            # Create StudentProfile
            student = StudentProfile.objects.create(
                user=user,
                roll_number=validated_data['roll_number'],
                hostel_name=validated_data['hostel_name'],
                room_number=validated_data['room_number'],
                contact_number=validated_data.get('contact_number', ''),
                mess_plan=validated_data['mess_plan'],
                joining_date=validated_data['start_date'],
                prefers_breakfast=validated_data.get('prefers_breakfast', True),
                prefers_lunch=validated_data.get('prefers_lunch', True),
                prefers_dinner=validated_data.get('prefers_dinner', True)
            )
            
            # Create Initial Bill
            Bill.objects.create(
                student=student,
                billing_type=validated_data['billing_type'],
                start_date=validated_data['start_date'],
                payment_status=validated_data['payment_status']
            )
            
            return student
