
from django.contrib import admin

from config.admin_site import tuition_admin_site
from .models import Review


@admin.register(Review, site=tuition_admin_site)
class ReviewAdmin(admin.ModelAdmin):

    list_display = (
        "guardian",
        "tutor",
        "rating",
        "comment",
        "created_at",
    )

    list_filter = (
        "rating",
        "created_at",
    )

    search_fields = (
        "guardian__username",
        "tutor__username",
        "comment",
    )

    list_per_page = 15
    date_hierarchy = "created_at"
