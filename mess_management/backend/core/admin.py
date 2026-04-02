from django.contrib import admin
from .models import StudentProfile, MenuItem, WeeklyMenu, InventoryItem, InventoryLog, Attendance, Leave, Bill, Payment, Feedback

admin.site.register(StudentProfile)
admin.site.register(MenuItem)

class WeeklyMenuAdmin(admin.ModelAdmin):
    list_display = ('day', 'meal_type', 'get_menu_items')
    list_filter = ('day', 'meal_type')
    
    def get_menu_items(self, obj):
        return ", ".join([p.item_name for p in obj.menu_items.all()])
    get_menu_items.short_description = 'Menu Items'

admin.site.register(WeeklyMenu, WeeklyMenuAdmin)
admin.site.register(InventoryItem)
admin.site.register(InventoryLog)
admin.site.register(Attendance)
admin.site.register(Leave)
admin.site.register(Bill)
admin.site.register(Payment)
admin.site.register(Feedback)
