from django.contrib import admin
from .models import StudentProfile, MenuItem, WeeklyMenu, InventoryItem, InventoryLog, Attendance, Bill, Payment, Feedback, Leave

# Custom Admin View for Weekly Menu
class WeeklyMenuAdmin(admin.ModelAdmin):
    list_display = ('day', 'meal_type', 'get_menu_items')
    list_filter = ('day', 'meal_type')
    ordering = ('day', 'meal_type')

    def get_menu_items(self, obj):
        return ", ".join([p.item_name for p in obj.menu_items.all()])
    get_menu_items.short_description = 'Menu Items'

# Re-registering with custom Admin
admin.site.unregister(WeeklyMenu)
admin.site.register(WeeklyMenu, WeeklyMenuAdmin)

# Registering others (ensure no duplicates if file overwritten)
# Using a clean slate approach for this file to avoid "AlreadyRegistered" errors if I just append.
# So I will rewrite the whole file with the custom class.
