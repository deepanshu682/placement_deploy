

# Create your views here.
from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from .models import Company
from jobs.models import Job


@login_required
def company_dashboard(request):

    company, created = Company.objects.get_or_create(
        user=request.user
    )

    jobs = Job.objects.filter(company=company)

    return render(
        request,
        "company_dashboard.html",
        {"jobs": jobs}
    )