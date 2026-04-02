from django.db import models
from django.contrib.auth.models import User

# 3. StudentProfile
class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    roll_number = models.CharField(max_length=20, unique=True)
    hostel_name = models.CharField(max_length=50) # Renamed from hostel_block
    room_number = models.CharField(max_length=10)
    contact_number = models.CharField(max_length=30, blank=True) # New
    mess_plan = models.CharField(max_length=50, blank=True)
    joining_date = models.DateField(null=True, blank=True)
    accrued_leave_days = models.IntegerField(default=0) # Days to be credited to next bill
    remaining_plan_days = models.IntegerField(default=0) # New: Validity Counter
    
    # Structured Allergies
    allergy_nuts = models.BooleanField(default=False)
    allergy_dairy = models.BooleanField(default=False)
    allergy_gluten = models.BooleanField(default=False)
    allergy_eggs = models.BooleanField(default=False)
    allergy_soy = models.BooleanField(default=False)
    allergy_other = models.TextField(blank=True, null=True)

    # Meal Preferences
    prefers_breakfast = models.BooleanField(default=True)
    prefers_lunch = models.BooleanField(default=True)
    prefers_dinner = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.username} ({self.roll_number})"

# 4. MenuItem
class MenuItem(models.Model):
    CATEGORY_CHOICES = [
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Dinner', 'Dinner'),
    ]
    item_name = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    price = models.DecimalField(max_digits=6, decimal_places=2, default=0.00, blank=True, null=True)
    ingredients = models.TextField(blank=True, null=True)
    
    # Allergen Flags
    contains_nuts = models.BooleanField(default=False)
    contains_dairy = models.BooleanField(default=False)
    contains_gluten = models.BooleanField(default=False)
    contains_eggs = models.BooleanField(default=False)
    contains_soy = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.item_name} ({self.category})"

# 5. Voting System Models
class VotingCandidate(models.Model):
    name = models.CharField(max_length=100)
    image_url = models.URLField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name

class Vote(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE)
    candidate = models.ForeignKey(VotingCandidate, on_delete=models.CASCADE)
    week_number = models.IntegerField() # e.g. 202601 for week 1 of 2026
    voted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'week_number')

    def __str__(self):
        return f"{self.student.username} voted for {self.candidate.name}"

# 5. WeeklyMenu
class WeeklyMenu(models.Model):
    DAYS_OF_WEEK = [
        ('Monday', 'Monday'),
        ('Tuesday', 'Tuesday'),
        ('Wednesday', 'Wednesday'),
        ('Thursday', 'Thursday'),
        ('Friday', 'Friday'),
        ('Saturday', 'Saturday'),
        ('Sunday', 'Sunday'),
    ]
    MEAL_TYPES = [
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Dinner', 'Dinner'),
    ]
    day = models.CharField(max_length=20, choices=DAYS_OF_WEEK)
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPES)
    menu_items = models.ManyToManyField(MenuItem)

    def __str__(self):
        return f"{self.day} - {self.meal_type}"

# 6. Attendance
class Attendance(models.Model):
    MEAL_TYPES = [
        ('Breakfast', 'Breakfast'),
        ('Lunch', 'Lunch'),
        ('Dinner', 'Dinner'),
    ]
    STATUS_CHOICES = [
        ('Present', 'Present'),
        ('Absent', 'Absent'),
        ('Expected', 'Expected'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    date = models.DateField()
    meal_type = models.CharField(max_length=20, choices=MEAL_TYPES)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Present')
    ate_meal = models.BooleanField(default=False) # New: Track consumption
    is_locked = models.BooleanField(default=False) # Locked records (skips) cannot be edited

    def __str__(self):
        return f"{self.student.roll_number} - {self.date} ({self.meal_type})"

# 7. Leave (New)
class Leave(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    from_date = models.DateField()
    to_date = models.DateField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')

    def __str__(self):
        return f"Leave {self.student.roll_number} ({self.from_date} to {self.to_date})"

# 8. Bill
from datetime import timedelta, date

class Bill(models.Model):
    PAYMENT_STATUS = [
        ('Paid', 'Paid'),
        ('Unpaid', 'Unpaid'),
    ]
    BILLING_TYPE_CHOICES = [
        ('Daily', 'Per Day'),
        ('Weekly', 'Per Week'),
        ('Monthly', 'Per Month'),
        ('Semi-Annually', 'Per 6 Months'),
        ('Annually', 'Per Year'),
    ]
    
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    billing_type = models.CharField(max_length=20, choices=BILLING_TYPE_CHOICES, default='Monthly')
    start_date = models.DateField()
    end_date = models.DateField(blank=True, null=True) # Auto-calculated if not provided
    
    total_meals = models.IntegerField(default=0)
    rate_per_meal = models.DecimalField(max_digits=6, decimal_places=2, default=50.00) # Example default
    
    base_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True) # Auto-calculated
    
    generated_date = models.DateField(auto_now_add=True)
    payment_status = models.CharField(max_length=10, choices=PAYMENT_STATUS, default='Unpaid')

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        
        # Auto-calculate end_date based on billing_type
        if self.start_date and not self.end_date:
            if self.billing_type == 'Daily':
                self.end_date = self.start_date
            elif self.billing_type == 'Weekly':
                self.end_date = self.start_date + timedelta(weeks=1)
            elif self.billing_type == 'Monthly':
                self.end_date = self.start_date + timedelta(days=30)
            elif self.billing_type == 'Semi-Annually':
                self.end_date = self.start_date + timedelta(days=180)
            elif self.billing_type == 'Annually':
                self.end_date = self.start_date + timedelta(days=365)
        
        # Estimate meals 
        if self.total_meals == 0 and self.start_date and self.end_date:
            days = (self.end_date - self.start_date).days
            self.total_meals = max(days, 1) * 3
            
        # Auto-calculate total_amount
        if self.base_amount is not None and self.tax_amount is not None:
            if self.base_amount > 0 or self.tax_amount > 0:
                self.total_amount = self.base_amount + self.tax_amount
            elif self.total_meals and self.rate_per_meal:
                self.total_amount = self.total_meals * getattr(self, "rate_per_meal", 50)
            
        super().save(*args, **kwargs)
        
        # Update remaining_plan_days if Paid
        if is_new and self.payment_status == 'Paid':
            days_to_add = (self.end_date - self.start_date).days
            self.student.remaining_plan_days += max(days_to_add, 1)
            self.student.save()
            # Generate payment
            from .models import Payment, MealConfirmation
            Payment.objects.create(
                bill=self,
                amount_paid=self.total_amount or 0,
                payment_mode='System Generated',
                transaction_id=f"TXN-ADMIN-{self.id}"
            )
            # Create confirmations
            for i in range(max(days_to_add + 1, 1)):
                d = self.start_date + timedelta(days=i)
                MealConfirmation.objects.get_or_create(
                    student=self.student,
                    date=d,
                    defaults={'breakfast': True, 'lunch': True, 'dinner': True, 'auto_confirmed': True}
                )
        elif not is_new:
            old_bill = Bill.objects.filter(pk=self.pk).first()
            if old_bill and old_bill.payment_status == 'Unpaid' and self.payment_status == 'Paid':
                days_to_add = (self.end_date - self.start_date).days
                self.student.remaining_plan_days += max(days_to_add, 1)
                self.student.save()


    def __str__(self):
        return f"Bill {self.student.roll_number} ({self.start_date} - {self.end_date})"

# 9. Payment
class Payment(models.Model):
    bill = models.ForeignKey(Bill, on_delete=models.CASCADE)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateField(auto_now_add=True)
    payment_mode = models.CharField(max_length=50) # e.g. Cash, Online
    transaction_id = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"Payment {self.amount_paid} for Bill {self.bill.id}"

# 10. InventoryItem
class InventoryItem(models.Model):
    item_name = models.CharField(max_length=100)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    unit = models.CharField(max_length=20)
    minimum_level = models.DecimalField(max_digits=10, decimal_places=2, default=10.00)

    def __str__(self):
        return self.item_name

# 11. InventoryLog
class InventoryLog(models.Model):
    ACTION_TYPE = [
        ('Added', 'Added'),
        ('Consumed', 'Consumed'),
    ]
    inventory_item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE)
    quantity_changed = models.DecimalField(max_digits=10, decimal_places=2)
    action_type = models.CharField(max_length=20, choices=ACTION_TYPE)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.action_type} {self.inventory_item.item_name}"

# 12. Feedback
class Feedback(models.Model):
    STATUS_CHOICES = [
        ('Open', 'Open'),
        ('Resolved', 'Resolved'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    message = models.TextField()
    rating = models.IntegerField(default=5) # 1-5 stars
    date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Open')

    def __str__(self):
        return f"Feedback from {self.student.roll_number}"

# 13. MealConfirmation (New)
class MealConfirmation(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    date = models.DateField()
    
    # Meal specific flags (True = Confirmed, False = Cancelled)
    breakfast = models.BooleanField(default=True)
    lunch = models.BooleanField(default=True)
    dinner = models.BooleanField(default=True)
    
    auto_confirmed = models.BooleanField(default=True)
    confirmed_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'date')

    def __str__(self):
        return f"{self.student.roll_number} - {self.date} [B:{self.breakfast} L:{self.lunch} D:{self.dinner}]"


# 14. Penalty (Deprecating in favor of PlanDeduction day-deductions)
class Penalty(models.Model):
    PENALTY_TYPES = [
        ('Wastage', 'Marked Present but Absent'),
        ('Unplanned', 'Marked Absent but Present'),
        ('Late', 'Late Marking (Admin Discretion)'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    date = models.DateField()
    meal_type = models.CharField(max_length=20)
    penalty_type = models.CharField(max_length=20, choices=PENALTY_TYPES)
    amount = models.DecimalField(max_digits=6, decimal_places=2, default=50.00)
    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Penalty {self.penalty_type} for {self.student.roll_number} on {self.date}"

# 15. PlanDeduction (Updated for Day-based Deductions & Penalties)
class PlanDeduction(models.Model):
    STATUS_CHOICES = [
        ('APPLIED', 'Applied'),
        ('WAIVED', 'Waived'),
    ]
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE)
    attendance = models.ForeignKey('Attendance', on_delete=models.SET_NULL, null=True, blank=True)
    date = models.DateField(auto_now_add=True)
    meal_type = models.CharField(max_length=20)
    reason = models.CharField(max_length=100) # e.g. "Meal Consumed", "Wastage Penalty"
    remaining_days_after = models.IntegerField()
    
    # New Fields for Overhaul
    deduction_value = models.IntegerField(default=1) # How many days deducted
    is_penalty = models.BooleanField(default=False)  # True if penalty, False if normal usage
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='APPLIED')
    
    def __str__(self):
        type_label = "PENALTY" if self.is_penalty else "USAGE"
        return f"[{type_label}] {self.student.roll_number} - {self.reason} (-{self.deduction_value} days)"

# 16. PasswordResetToken (New)
class PasswordResetToken(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    token = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    def is_expired(self):
        from django.utils import timezone
        return timezone.now() > self.expires_at

    def __str__(self):
        return f"Token for {self.user.username} (Used: {self.is_used})"
