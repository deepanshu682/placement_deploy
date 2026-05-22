from rest_framework import serializers
from django.contrib.auth import get_user_model
from students.models import Student
from companies.models import Company
from jobs.models import Job
from applications.models import Application

User = get_user_model()

class UserMiniSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone']

class StudentSerializer(serializers.ModelSerializer):
    user_details = UserMiniSerializer(source='user', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', required=False)
    phone = serializers.CharField(source='user.phone', required=False)

    class Meta:
        model = Student
        fields = ['id', 'user', 'user_details', 'username', 'email', 'phone', 'college', 'branch', 'graduation_year', 'skills', 'profile_image', 'resume']
        read_only_fields = ['user']

    def update(self, instance, validated_data):
        # Handle updating nested User fields
        user_data = validated_data.pop('user', {})
        user = instance.user
        
        email = user_data.get('email')
        if email is not None:
            user.email = email
            
        phone = user_data.get('phone')
        if phone is not None:
            user.phone = phone
            
        user.save()

        # Update Student fields
        instance.college = validated_data.get('college', instance.college)
        instance.branch = validated_data.get('branch', instance.branch)
        instance.graduation_year = validated_data.get('graduation_year', instance.graduation_year)
        instance.skills = validated_data.get('skills', instance.skills)
        instance.profile_image = validated_data.get('profile_image', instance.profile_image)
        instance.resume = validated_data.get('resume', instance.resume)
        instance.save()
        
        return instance

class CompanySerializer(serializers.ModelSerializer):
    user_details = UserMiniSerializer(source='user', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', required=False)
    phone = serializers.CharField(source='user.phone', required=False)

    class Meta:
        model = Company
        fields = ['id', 'user', 'user_details', 'username', 'email', 'phone', 'company_name', 'website', 'location', 'description', 'logo', 'is_approved']
        read_only_fields = ['user', 'is_approved']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})
        user = instance.user
        
        email = user_data.get('email')
        if email is not None:
            user.email = email
            
        phone = user_data.get('phone')
        if phone is not None:
            user.phone = phone
            
        user.save()

        instance.company_name = validated_data.get('company_name', instance.company_name)
        instance.website = validated_data.get('website', instance.website)
        instance.location = validated_data.get('location', instance.location)
        instance.description = validated_data.get('description', instance.description)
        instance.logo = validated_data.get('logo', instance.logo)
        instance.save()
        
        return instance

class JobSerializer(serializers.ModelSerializer):
    company_details = CompanySerializer(source='company', read_only=True)
    company_name = serializers.CharField(source='company.company_name', read_only=True)
    company_logo = serializers.ImageField(source='company.logo', read_only=True)

    class Meta:
        model = Job
        fields = ['id', 'title', 'company', 'company_name', 'company_logo', 'company_details', 'description', 'location', 'salary', 'job_type', 'deadline', 'posted_date']
        read_only_fields = ['company']

class ApplicationSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)
    job_details = JobSerializer(source='job', read_only=True)
    
    student_name = serializers.CharField(source='student.user.username', read_only=True)
    student_email = serializers.CharField(source='student.user.email', read_only=True)
    student_phone = serializers.CharField(source='student.user.phone', read_only=True)
    student_college = serializers.CharField(source='student.college', read_only=True)
    student_branch = serializers.CharField(source='student.branch', read_only=True)
    student_graduation_year = serializers.IntegerField(source='student.graduation_year', read_only=True)
    student_skills = serializers.CharField(source='student.skills', read_only=True)
    student_resume = serializers.FileField(source='student.resume', read_only=True)

    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='job.company.company_name', read_only=True)

    class Meta:
        model = Application
        fields = [
            'id', 'student', 'student_details', 'student_name', 'student_email', 'student_phone',
            'student_college', 'student_branch', 'student_graduation_year', 'student_skills', 'student_resume',
            'job', 'job_details', 'job_title', 'company_name', 'applied_date', 'status'
        ]
        read_only_fields = ['student', 'status']
