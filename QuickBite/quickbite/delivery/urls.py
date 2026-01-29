from django.urls import path
from . import views

urlpatterns = [
path("cart/add-to-cart/", views.AddToCartAPIView.as_view(), name="add_to_cart"),
path("cart/", views.CartAPIView.as_view(), name="cart"),
path("checkout/", views.CheckoutAPIView.as_view(), name="checkout"),
path("orders/", views.OrderListAPIView.as_view(), name="orders"),
path("cart-item/<int:pk>/", views.CartItemUpdateAPIView.as_view()),
path("cart-item/<int:pk>/delete/", views.CartItemDeleteAPIView.as_view()),
path("signup/", views.SignupAPIView.as_view()),
path("verify-otp/", views.VerifyOTPAPIView.as_view()),
path("restaurants/", views.RestaurantListAPIView.as_view()),
path("restaurants/<int:restaurant_id>/menu/", views.RestaurantMenuAPIView.as_view()),
# path("api/restaurants/<int:restaurant_id>/menu/", views.RestaurantMenuAPIView.as_view()),
path("orders/<int:pk>/cancel/", views.CancelOrderAPIView.as_view()),
path("admin/orders/", views.AdminOrderListAPIView.as_view()),
path("admin/orders/<int:pk>/status/", views.AdminUpdateOrderStatusAPIView.as_view()),
path("profile/", views.ProfileAPIView.as_view()),
path("create-payment/", views.CreatePaymentAPIView.as_view()),


]