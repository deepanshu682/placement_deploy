from django.shortcuts import render, redirect

# Create your views here.

from django.http import Http404, HttpResponseRedirect
from .models import Job
from django.urls import reverse
from students.models import Student
from applications.models import Application
from applications.forms import ApplicationForm
from django.contrib.auth.decorators import login_required
from companies.models import Company
from .forms import JobForm
from django.contrib import messages


def job_list(request):
    jobs = Job.objects.all().order_by("-posted_date")
    return render(request, "home.html", {"jobs": jobs})


def job_detail(request, job_id):

    job = Job.objects.get(id=job_id)

    applied = False

    if request.user.is_authenticated and request.user.role == "student":
        student, created = Student.objects.get_or_create(
            user=request.user
        )

        applied = Application.objects.filter(
            job=job,
            student=student
        ).exists()

        if request.method == "POST" and not applied:

            Application.objects.create(
                job=job,
                student=student
            )

            messages.success(
                request,
                "Application submitted successfully!"
            )

            return redirect("student-dashboard")

    return render(
        request,
        "job_detail.html",
        {
            "job": job,
            "applied": applied
        }
    )

@login_required
def post_job(request):

    company, created = Company.objects.get_or_create(
        user=request.user
    )

    form = JobForm(request.POST or None)

    if form.is_valid():
        job = form.save(commit=False)
        job.company = company
        job.save()
        return redirect("company-dashboard")

    return render(request, "post_job.html", {"form": form})



@login_required
def job_applicants(request, job_id):

    company, created = Company.objects.get_or_create(
        user=request.user
    )

    job = Job.objects.get(id=job_id, company=company)    #Company can ONLY see its own job applicants.

    applications = Application.objects.filter(
        job=job
    ).select_related("student", "student__user")

    return render(
        request,
        "job_applicants.html",
        {
            "job": job,
            "applications": applications
        }
    )


@login_required
def delete_job(request, job_id):

    company, created = Company.objects.get_or_create(
        user=request.user
    )

    job = Job.objects.get(id=job_id, company=company)
    job.delete()

    return redirect("company-dashboard")


@login_required
def update_application_status(request, app_id, status):

    company, created = Company.objects.get_or_create(
        user=request.user
    )

    application = Application.objects.get(id=app_id)

    # security check
    if application.job.company != company:
        return redirect("company-dashboard")

    application.status = status
    application.save()

    return redirect("job-applicants", job_id=application.job.id)
