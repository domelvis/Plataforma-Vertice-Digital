from django.contrib import admin

from .models import Project, Proposal, Task


class TaskInline(admin.TabularInline):
    model = Task
    extra = 0


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["name", "customer", "status", "due_date"]
    list_filter = ["status"]
    search_fields = ["name"]
    inlines = [TaskInline]


@admin.register(Proposal)
class ProposalAdmin(admin.ModelAdmin):
    list_display = ["title", "customer", "amount", "status"]
    list_filter = ["status"]
