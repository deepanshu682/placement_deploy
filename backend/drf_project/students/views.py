
# Create your views here.
from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from .models import Student
from .forms import StudentProfileForm
from applications.models import Application


@login_required
def student_profile(request):

    # student = Student.objects.get(user=request.user)
    student, created = Student.objects.get_or_create(user=request.user)

    form = StudentProfileForm(
        request.POST or None,
        request.FILES or None,
        instance=student
    )

    if form.is_valid():
        form.save()
        return redirect("home")

    return render(
        request,
        "student_profile.html",
        {"form": form}
    )

@login_required
def student_dashboard(request):

    student, created = Student.objects.get_or_create(
        user=request.user
    )

    applications = Application.objects.filter(
        student=student
    ).select_related("job", "job__company")

    return render(
        request,
        "student_dashboard.html",
        {"applications": applications}
    )