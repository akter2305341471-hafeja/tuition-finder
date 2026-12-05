
from django.contrib import admin

from config.admin_site import tuition_admin_site
from .models import Application, TuitionPost


@admin.register(TuitionPost, site=tuition_admin_site)
class TuitionPostAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "guardian",
        "student_class",
        "subject",
        "area",
        "salary",
        "approval",
        "is_filled",
        "created_at",
    )

    list_filter = (
        "approval",
        "is_filled",
        "student_class",
        "area",
    )

    search_fields = (
        "title",
        "guardian__username",
        "subject",
        "area",
    )

    list_editable = (
        "approval",
    )

    list_per_page = 15
    date_hierarchy = "created_at"

    actions = [
        "approve_posts",
        "remove_posts",
    ]

    @admin.action(description="Approve selected tuition posts")
    def approve_posts(self, request, queryset):
        queryset.update(
            approval="APPROVED"
        )

    @admin.action(description="Remove selected tuition posts")
    def remove_posts(self, request, queryset):
        queryset.update(
            approval="REMOVED"
        )


@admin.register(Application, site=tuition_admin_site)
class ApplicationAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "tutor",
        "post",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
        "created_at",
    )

    search_fields = (
        "tutor__username",
        "tutor__first_name",
        "post__title",
    )

    list_editable = (
        "status",
    )

    list_per_page = 15
    date_hierarchy = "created_at"

    actions = [
        "mark_accepted",
        "mark_rejected",
    ]

    @admin.action(description="Approve selected applications")
    def mark_accepted(self, request, queryset):
        queryset.update(
            status="ACCEPTED"
        )

    @admin.action(description="Reject selected applications")
    def mark_rejected(self, request, queryset):
        queryset.update(
            status="REJECTED"
        )
