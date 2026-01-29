from rest_framework import serializers

from .models import CartItem, Item, Order, OrderItem, Restaurant, FoodItem
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class ItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Item
        fields = ['id', 'name', 'price']
        
class CartItemSerializer(serializers.ModelSerializer):
    item = ItemSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ['id', 'item', 'quantity']
        
class OrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["item_name", "quantity", "price"]

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(
        many=True, 
        source="order_items", 
        read_only=True
        )

    class Meta:
        model = Order
        fields = ["id", "status", "total_amount", "created_at", "items"]
        
class FoodItemSerializer(serializers.ModelSerializer):
    
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = FoodItem
        fields = ["id", "name", "price", "image"]
        
    def get_image(self, obj):
        if obj.image:
            return obj.image.url
        return None

class RestaurantMenuSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()

    class Meta:
        model = Restaurant
        fields = ["id", "name", "items"]

    def get_items(self, obj):
        items = obj.items.filter(is_available=True)
        return FoodItemSerializer(items, many=True).data
    
class CustomTokenSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)

        if not self.user.is_verified:
            raise Exception("Email not verified")

        return data
