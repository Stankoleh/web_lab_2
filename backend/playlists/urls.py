from django.urls import path
from .views import playlists_collection, playlist_detail, add_track

urlpatterns = [
    path('playlists/', playlists_collection),
    path('playlists/<int:playlist_id>/', playlist_detail),
    path('playlists/<int:playlist_id>/tracks/', add_track),
]
