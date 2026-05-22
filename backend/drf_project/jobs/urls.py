from django.urls import path
from .views import job_list, job_detail, post_job, job_applicants, delete_job, update_application_status

urlpatterns = [
    path('', job_list, name="home"),
    path('job/<int:job_id>/', job_detail, name="job-detail"),
    path("company/post-job/", post_job, name="post-job"),
    path("company/job/<int:job_id>/applicants/", job_applicants, name="job-applicants"),
    path("company/job/<int:job_id>/delete/", delete_job, name="delete-job"),
    path("application/<int:app_id>/<str:status>/", update_application_status, name="update-status"),

]