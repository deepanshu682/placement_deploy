from django.urls import path
from .views import student_profile, student_dashboard

urlpatterns = [
    path("student/profile/", student_profile, name="student-profile"),
    path("student/dashboard/", student_dashboard, name="student-dashboard"),
]