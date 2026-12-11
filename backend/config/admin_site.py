
from django.contrib.admin import AdminSite


class TuitionAdminSite(AdminSite):
    site_header = "Tuition Finder Admin Panel"
    site_title = "Tuition Finder Admin"
    index_title = "Dashboard"
    index_template = "admin/index.html"

    def index(self, request, extra_context=None):
        from accounts.models import User, TutorProfile
        from tuitions.models import TuitionPost, Application
        from reviews.models import Review

        context = {
            "total_users": User.objects.exclude(
                role="ADMIN"
            ).count(),

            "approved_tutors": TutorProfile.objects.filter(
                verification="APPROVED"
            ).count(),

            "pending_tutors": TutorProfile.objects.filter(
                verification="PENDING"
            ).count(),

            "rejected_tutors": TutorProfile.objects.filter(
                verification="REJECTED"
            ).count(),

            "pending_applications": Application.objects.filter(
                status="PENDING"
            ).count(),

            "approved_applications": Application.objects.filter(
                status="ACCEPTED"
            ).count(),

            "total_posts": TuitionPost.objects.count(),

            "pending_posts": TuitionPost.objects.filter(
                approval="PENDING"
            ).count(),

            "approved_posts": TuitionPost.objects.filter(
                approval="APPROVED"
            ).count(),

            "total_reviews": Review.objects.count(),

            "pending_tutors_list": TutorProfile.objects.select_related(
                "user"
            ).filter(
                verification="PENDING"
            ).order_by("-id")[:5],

            "recent_applications": Application.objects.select_related(
                "tutor",
                "post",
            ).filter(
                status="PENDING"
            ).order_by("-created_at")[:5],
        }

        if extra_context:
            context.update(extra_context)

        return super().index(
            request,
            extra_context=context,
        )


tuition_admin_site = TuitionAdminSite(name="tuition_admin")
