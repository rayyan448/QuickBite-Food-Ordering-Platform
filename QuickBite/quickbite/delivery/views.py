import random
from urllib import request, response
from django.conf import settings
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, render
# from django.contrib.auth.models import User

from .utils import generate_otp

from .serializers import CartItemSerializer, OrderSerializer, RestaurantMenuSerializer
from .models import Cart, CartItem, Item, Order, OrderItem, Restaurant, FoodItem
from django.contrib.auth.decorators import login_required
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework.authentication import BasicAuthentication
from rest_framework.authentication import BaseAuthentication
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAdminUser
from .models import EmailOTP
from django.core.mail import send_mail
from .utils import razorpay_client
from django.contrib.auth import get_user_model
User = get_user_model()


# Create your views here.

@login_required
def add_to_cart(request, item_id):
    user = request.user
    item = Item.objects.get(id=item_id)

    cart, cart_created = Cart.objects.get_or_create(
        user=user,
        is_active=True
    )

    cart_item, item_created = CartItem.objects.get_or_create(
        cart=cart,
        item=item,
        defaults={"quantity": 1}
    )

    if not item_created:
        cart_item.quantity += 1
        cart_item.save()
    # return HttpResponse("Item added to cart")

class AddToCartAPIView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    def post(self, request):
        user = request.user
        item_id = request.data.get('item_id')
        try:
            item = FoodItem.objects.get(id=item_id)
        except FoodItem.DoesNotExist:
            return Response({"error": "Item not found"}, status=status.HTTP_404_NOT_FOUND)
        cart, _ = Cart.objects.get_or_create(
            user=user,
            is_active=True
        )
        cart_item, item_created = CartItem.objects.get_or_create(
            cart=cart,
            item=item,
            defaults={"quantity": 1}
        )
        if not item_created:
            cart_item.quantity += 1
            cart_item.save()
        return Response({"message": "Item added to cart"}, status=status.HTTP_200_OK)
    
    
class CartAPIView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        cart = Cart.objects.filter(user=user, is_active=True).first()
        if not cart:
            return Response(
            {
                "items": [],
                "total_amount": "0.00"
            }
        )
        cart_items = cart.items.all()
        serializer = CartItemSerializer(cart_items, many=True)
        total = sum(
            ci.item.price * ci.quantity for ci in cart_items
        )
        # for cart_item in cart_items:
        #     total_amount += cart_item.item.price * cart_item.quantity
        return Response(
        {
            "items": serializer.data,
            "total_amount": f"{total:.2f}"
        }
    )

        
class CheckoutAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        payment_method = request.data.get("payment_method")
        
        print("PAYMENT METHOD RECEIVED 👉", payment_method)

        if not payment_method:
            return Response(
                {"error": "Payment method required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = Cart.objects.filter(user=user, is_active=True).first()

        if not cart or not cart.items.exists():
            return Response(
                {"error": "Cart is empty"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # ✅ Calculate total
        total_amount = sum(
            item.item.price * item.quantity for item in cart.items.all()
        )

        # ✅ Decide payment status
        if payment_method == "COD":
            payment_status = "PENDING"
        else:
            # Later: verify Razorpay / Stripe here
            payment_status = "SUCCESS"

        # ✅ Create order
        order = Order.objects.create(
            user=user,
            total_amount=total_amount,
            payment_method=payment_method,
            payment_status=payment_status,
            status="PLACED"
        )

        # ✅ Move cart items → order items
        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                item=cart_item.item,
                quantity=cart_item.quantity,
                price=cart_item.item.price
            )

        # ✅ Clear cart
        cart.items.all().delete()
        cart.is_active = False
        cart.save()

        return Response(
            {
                "message": "Order placed successfully",
                "order_id": order.id,
                "payment_method": payment_method,
                "payment_status": payment_status,
                "total_amount": str(total_amount),
            },
            status=status.HTTP_201_CREATED
        )

            
class OrderListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).order_by("-created_at")
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
    
@method_decorator(csrf_exempt, name="dispatch")
class CartItemUpdateAPIView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            cart_item = CartItem.objects.get(
                id=pk,
                cart__user=request.user,
                cart__is_active=True
            )
        except CartItem.DoesNotExist:
            return Response({"error": "Item not found"}, status=404)

        action = request.data.get("action")

        if action == "increment":
            cart_item.quantity += 1
        elif action == "decrement":
            cart_item.quantity -= 1
            if cart_item.quantity <= 0:
                cart_item.delete()
                return Response({"message": "Item removed"})
        else:
            return Response({"error": "Invalid action"}, status=400)

        cart_item.save()
        return Response({"quantity": cart_item.quantity})

@method_decorator(csrf_exempt, name="dispatch")
class CartItemDeleteAPIView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            cart_item = CartItem.objects.get(
                id=pk,
                cart__user=request.user,
                cart__is_active=True
            )
        except CartItem.DoesNotExist:
            return Response({"error": "Item not found"}, status=404)

        cart_item.delete()
        return Response({"message": "Item removed"})
    
class SignupAPIView(APIView):
    authentication_classes = []
    permission_classes = []
    def post(self, request):
        username = request.data.get("username")
        email = request.data.get("email")
        password = request.data.get("password")

        if not username or not password:
            return Response({"error": "Missing fields"}, status=400)

        if User.objects.filter(username=username).exists():
            return Response({"error": "Username already exists"}, status=400)
        
        if User.objects.filter(email=email).exists():
            return Response({"error": "Email already exists"}, status=400)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            is_active=True
        )
        
        otp = generate_otp()
        
        EmailOTP.objects.create(user=user, otp=otp)
        
        send_mail(
            subject = "QuickBite OTP Verification",
            message = f"Your OTP is {otp}",
            from_email = settings.EMAIL_HOST_USER,
            recipient_list = [email],
            fail_silently=False,
        )
        
        return Response({"message": "OTP sent to email. Please verify to activate your account."}, status=201)

        return Response({"message": "User created"}, status=201)
    
class VerifyOTPAPIView(APIView):
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        email = request.data.get("email")
        otp = request.data.get("otp")

        if not email or not otp:
            return Response({"error": "Email and OTP required"}, status=400)

        User = get_user_model()

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "Invalid user"}, status=400)

        try:
            email_otp = EmailOTP.objects.get(user=user)
        except EmailOTP.DoesNotExist:
            return Response({"error": "OTP not found"}, status=400)

        # ✅ Expiry check
        if email_otp.is_expired():
            email_otp.delete()
            return Response({"error": "OTP expired"}, status=400)

        # ✅ OTP check
        if str(email_otp.otp) != str(otp):
            return Response({"error": "Invalid OTP"}, status=400)

        # ✅ Success
        user.is_active = True
        user.is_verified = True
        user.save()
        email_otp.delete()

        return Response({"message": "Email verified successfully"}, status=200)


    
class RestaurantListAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        restaurants = Restaurant.objects.filter(is_active=True)

        data = []
        for r in restaurants:
            data.append({
                "id": r.id,
                "name": r.name,
                "description": r.description,
            })

        return Response(data)


class RestaurantMenuAPIView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, restaurant_id):
        restaurant = Restaurant.objects.get(
            id=restaurant_id,
            is_active=True
        )
        serializer = RestaurantMenuSerializer(restaurant)
        return Response(serializer.data)
    
    
class CancelOrderAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, user=request.user)

        if order.status != "PLACED":
            return Response(
                {"error": "Order cannot be cancelled"},
                status=400
            )

        order.status = "CANCELLED"
        order.save()
        return Response({"message": "Order cancelled"})
    
    
class AdminOrderListAPIView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        orders = Order.objects.all().order_by("-created_at")
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
    
    
class AdminUpdateOrderStatusAPIView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        order = get_object_or_404(Order, id=pk)
        new_status = request.data.get("status")

        valid_statuses = dict(Order.STATUS_CHOICES).keys()
        if new_status not in valid_statuses:
            return Response({"error": "Invalid status"}, status=400)

        order.status = new_status
        order.save()

        return Response({"message": "Order status updated"})
    
    
class ProfileAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "is_superuser": request.user.is_superuser
        })
        
class CreatePaymentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        amount = request.data.get("amount")

        if not amount:
            return Response({"error": "Amount required"}, status=400)

        # Razorpay expects amount in paise
        amount_in_paise = int(float(amount) * 100)

        razorpay_order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "payment_capture": 1
        })

        return Response({
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": "INR",
            "key": settings.RAZORPAY_KEY_ID
        })



        



