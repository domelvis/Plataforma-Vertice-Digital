from django.contrib import admin

from .models import CaseStudy, Technology


@admin.register(Technology)
class TechnologyAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}


@admin.register(CaseStudy)
class CaseStudyAdmin(admin.ModelAdmin):
    list_display = ["title", "client_name", "is_featured", "is_published"]
    list_filter = ["is_featured", "is_published"]
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ["technologies"]
