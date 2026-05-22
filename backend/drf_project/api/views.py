from rest_framework import views, generics, status, permissions, viewsets
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Q
from students.models import Student
from companies.models import Company
from jobs.models import Job
from applications.models import Application
from .serializers import StudentSerializer, CompanySerializer, JobSerializer, ApplicationSerializer

class IsStudent(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'student'

class IsCompany(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'company'

# Profile Views
class StudentProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsStudent]

    def get(self, request):
        student, created = Student.objects.get_or_create(user=request.user)
        serializer = StudentSerializer(student)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        student, created = Student.objects.get_or_create(user=request.user)
        serializer = StudentSerializer(student, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CompanyProfileView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsCompany]

    def get(self, request):
        company, created = Company.objects.get_or_create(
            user=request.user,
            defaults={
                "company_name": request.user.username,
                "location": "",
                "description": ""
            }
        )
        serializer = CompanySerializer(company)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        company, created = Company.objects.get_or_create(
            user=request.user,
            defaults={
                "company_name": request.user.username,
                "location": "",
                "description": ""
            }
        )
        serializer = CompanySerializer(company, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# Jobs API View
class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.all().order_by('-posted_date')
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsCompany()]

    def get_queryset(self):
        queryset = Job.objects.all().order_by('-posted_date')
        
        # Search filter
        search_query = self.request.query_params.get('search', None)
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) |
                Q(company__company_name__icontains=search_query) |
                Q(location__icontains=search_query) |
                Q(description__icontains=search_query)
            )

        # Job type filter
        job_type = self.request.query_params.get('job_type', None)
        if job_type:
            queryset = queryset.filter(job_type=job_type)

        # Location filter
        location = self.request.query_params.get('location', None)
        if location:
            queryset = queryset.filter(location__icontains=location)
            
        return queryset

    def perform_create(self, serializer):
        company, created = Company.objects.get_or_create(user=self.request.user)
        serializer.save(company=company)

    def destroy(self, request, *args, **kwargs):
        job = self.get_object()
        company, created = Company.objects.get_or_create(user=request.user)
        
        # Ensure company owns this job
        if job.company != company:
            return Response({"detail": "You do not have permission to delete this job posting."},
                            status=status.HTTP_403_FORBIDDEN)
                            
        return super().destroy(request, *args, **kwargs)

# Application Views
class JobApplyView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsStudent]

    def post(self, request, job_id):
        job = get_object_or_404(Job, id=job_id)
        student, created = Student.objects.get_or_create(user=request.user)

        # Check if already applied
        already_applied = Application.objects.filter(student=student, job=job).exists()
        if already_applied:
            return Response({"detail": "You have already applied for this job."}, status=status.HTTP_400_BAD_REQUEST)

        # Check deadline
        from datetime import date
        if job.deadline < date.today():
            return Response({"detail": "The deadline for this job posting has passed."}, status=status.HTTP_400_BAD_REQUEST)

        application = Application.objects.create(student=student, job=job, status='applied')
        serializer = ApplicationSerializer(application)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

class ApplicationListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            student, created = Student.objects.get_or_create(user=user)
            return Application.objects.filter(student=student).order_by('-applied_date')
        elif user.role == 'company':
            company, created = Company.objects.get_or_create(user=user)
            return Application.objects.filter(job__company=company).order_by('-applied_date')
        return Application.objects.none()

class ApplicationDetailView(generics.RetrieveAPIView):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'student':
            student, created = Student.objects.get_or_create(user=user)
            return Application.objects.filter(student=student)
        elif user.role == 'company':
            company, created = Company.objects.get_or_create(user=user)
            return Application.objects.filter(job__company=company)
        return Application.objects.none()

class UpdateApplicationStatusView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsCompany]

    def patch(self, request, app_id):
        application = get_object_or_404(Application, id=app_id)
        company, created = Company.objects.get_or_create(user=request.user)

        # Ensure company owns the job
        if application.job.company != company:
            return Response({"detail": "You do not have permission to update this application's status."},
                            status=status.HTTP_403_FORBIDDEN)

        new_status = request.data.get("status")
        valid_statuses = [choice[0] for choice in Application.STATUS_CHOICES]
        
        if new_status not in valid_statuses:
            return Response({"detail": f"Invalid status. Choose from: {', '.join(valid_statuses)}"},
                            status=status.HTTP_400_BAD_REQUEST)

        application.status = new_status
        application.save()
        serializer = ApplicationSerializer(application)
        return Response(serializer.data, status=status.HTTP_200_OK)
