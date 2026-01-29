from django.contrib import admin
from .models import Restaurant, FoodItem, User
from django.contrib.auth.admin import UserAdmin
# Register your models here.

admin.site.register(Restaurant)
# admin.site.register(FoodItem)

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    model = User

    list_display = ("id", "username", "email", "is_verified", "is_staff", "is_superuser")
    list_filter = ("is_verified", "is_staff", "is_superuser")

    fieldsets = (
        (None, {"fields": ("username", "password", "email")}),
        ("Verification", {"fields": ("is_verified",)}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )

    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("username", "email", "password1", "password2", "is_staff", "is_superuser"),
        }),
    )

    search_fields = ("username", "email")
    ordering = ("id",)
    
@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = ("name", "price", "restaurant")
