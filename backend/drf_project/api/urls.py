from django.urls import path, include
from rest_framework.routers import DefaultRouter
from accounts.views import RegisterView, LoginView, RefreshView, LogoutView, UserView
from .views import (
    StudentProfileView, CompanyProfileView, JobViewSet,
    JobApplyView, ApplicationListView, ApplicationDetailView, UpdateApplicationStatusView
)
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions

class DashboardProtectedView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        return Response({"message": f"Welcome to the dashboard, {request.user.username}"})

router = DefaultRouter()
router.register(r'jobs', JobViewSet, basename='jobs')

urlpatterns = [
    # Auth endpoints
    path('register/', RegisterView.as_view(), name='api-register'),
    path('login/', LoginView.as_view(), name='api-login'),
    path('refresh/', RefreshView.as_view(), name='api-refresh'),
    path('logout/', LogoutView.as_view(), name='api-logout'),
    path('user/', UserView.as_view(), name='api-user'),

    # Profile endpoints
    path('profile/student/', StudentProfileView.as_view(), name='api-student-profile'),
    path('profile/company/', CompanyProfileView.as_view(), name='api-company-profile'),

    # Jobs & Applications endpoints
    path('', include(router.urls)),
    path('jobs/<int:job_id>/apply/', JobApplyView.as_view(), name='api-job-apply'),
    path('applications/', ApplicationListView.as_view(), name='api-applications-list'),
    path('applications/<int:pk>/', ApplicationDetailView.as_view(), name='api-application-detail'),
    path('applications/<int:app_id>/status/', UpdateApplicationStatusView.as_view(), name='api-update-status'),
    
    # Dashboard endpoint (matching axiosInstance call in frontend Dashboard.jsx)
    path('dashboard-protected/', DashboardProtectedView.as_view(), name='api-dashboard-protected'),
]
