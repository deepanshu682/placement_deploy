from django.urls import path
from .views import company_dashboard

urlpatterns = [
    path("company/dashboard/", company_dashboard, name="company-dashboard"),
]