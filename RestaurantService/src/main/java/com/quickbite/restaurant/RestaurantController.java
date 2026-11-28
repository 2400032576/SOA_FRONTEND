package com.quickbite.restaurant;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/restaurants")
public class RestaurantController {
    private final Map<String, Restaurant> restaurants = new ConcurrentHashMap<>();
    private final Map<String, MenuItem> menu = new ConcurrentHashMap<>();

    public RestaurantController() {
        seedRestaurant("rest-001", "FlameGrill Gourmet Burgers", "Downtown Plaza, Sector 4", "American • Burgers • Fries", 4.8, 1420, "20-30 min", 2.99, "1550547660-d9450f859349", "$$");
        seedRestaurant("rest-002", "Bella Napoli Trattoria", "Little Italy, 5th Avenue", "Italian • Artisan Pizza • Pasta", 4.9, 2180, "25-35 min", 3.49, "1513104890138-7c749659a591", "$$");
        seedRestaurant("rest-003", "Tokyo Express Ramen & Sushi", "Eastside Tech Park, Tower B", "Japanese • Tonkotsu • Nigiri", 4.7, 980, "20-25 min", 2.49, "1569718212165-3a8278d5f624", "$$$");
        seedRestaurant("rest-004", "Spice Symphony Kitchen", "Royal Heritage Walk, North Wing", "North Indian • Biryani • Curries", 4.8, 1750, "30-40 min", 3.99, "1585937421612-70a008356fbe", "$$");
        seedRestaurant("rest-005", "GreenBite Superfood Bowls", "Uptown Health Hub", "Organic • Vegan • Smoothies", 4.6, 640, "15-25 min", 1.99, "1540420773420-3366772f4999", "$$");
        seedRestaurant("rest-006", "Taco Fiesta Cantina", "Sunset Boulevard, Marina Row", "Mexican • Birria Tacos • Nachos", 4.7, 1120, "20-30 min", 2.99, "1565299585323-38d6b0865b47", "$");
        seedItem("menu-101", "rest-001", "Truffle Angus Smashburger", "Double Angus patties, gruyere and truffle aioli on brioche.", 15.99, "Burgers", "1568901346375-23c9450c58cd", 12, true);
        seedItem("menu-102", "rest-001", "Crispy Parmesan Fries", "Hand-cut fries with parmesan and herbs.", 6.50, "Sides", "1573080496219-bb080dd4f877", 8, false);
        seedItem("menu-201", "rest-002", "Margherita DOP Pizza", "San Marzano tomato, fior di latte and basil.", 16.50, "Pizza", "1574071318508-1cdbab80d002", 18, true);
        seedItem("menu-202", "rest-002", "Tagliatelle Bolognese", "Slow-braised beef ragu with fresh pasta.", 19.00, "Pasta", "1551183053-bf91a1d81141", 20, false);
        seedItem("menu-301", "rest-003", "Tonkotsu Ramen", "Rich pork broth, chashu, egg and house noodles.", 17.50, "Ramen", "1569718212165-3a8278d5f624", 16, true);
        seedItem("menu-302", "rest-003", "Salmon Nigiri Set", "Six pieces of fresh salmon nigiri.", 14.00, "Sushi", "1579871494447-9811cf80d66c", 12, false);
        seedItem("menu-401", "rest-004", "Hyderabadi Chicken Biryani", "Fragrant basmati rice, saffron and slow-cooked chicken.", 18.00, "Biryani", "1563379091339-03246963d96c", 22, true);
        seedItem("menu-402", "rest-004", "Paneer Tikka Masala", "Tandoor-roasted paneer in a creamy tomato curry.", 16.00, "Curry", "1631452180519-c014fe946bc7", 18, false);
        seedItem("menu-501", "rest-005", "Harvest Glow Bowl", "Quinoa, avocado, roasted vegetables and tahini.", 14.50, "Bowls", "1512621776951-a57141f2eefd", 10, true);
        seedItem("menu-502", "rest-005", "Mango Green Smoothie", "Mango, spinach, banana and oat milk.", 8.00, "Smoothies", "1505252585461-04db1eb84625", 5, false);
        seedItem("menu-601", "rest-006", "Birria Street Tacos", "Three slow-braised beef tacos with consommé.", 16.00, "Tacos", "1551506412-6e9c2f2c56f6", 14, true);
        seedItem("menu-602", "rest-006", "Elote Corn Cup", "Charred corn, lime crema, cotija and chili.", 7.00, "Sides", "1551754655-cd27e1d3aab5", 7, false);
    }

    @GetMapping
    public List<Restaurant> getRestaurants() {
        return restaurants.values().stream().sorted((left, right) -> left.restaurantId().compareTo(right.restaurantId())).toList();
    }

    @GetMapping("/{restaurantId}")
    public Restaurant getRestaurant(@PathVariable String restaurantId) {
        Restaurant restaurant = restaurants.get(restaurantId);
        if (restaurant == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found");
        return restaurant;
    }

    @PutMapping("/{restaurantId}")
    public Restaurant updateRestaurant(@PathVariable String restaurantId, @RequestBody Restaurant restaurant) {
        if (!restaurants.containsKey(restaurantId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Restaurant not found");
        Restaurant updated = new Restaurant(restaurantId, restaurant.name(), restaurant.location(), restaurant.cuisine(), restaurant.rating(), restaurant.reviewsCount(), restaurant.deliveryTime(), restaurant.deliveryFee(), restaurant.imageUrl(), restaurant.bannerUrl(), restaurant.isOpen(), restaurant.priceTier(), restaurant.surgeMultiplier());
        restaurants.put(restaurantId, updated);
        return updated;
    }

    @GetMapping("/menu")
    public List<MenuItem> getMenu(@RequestParam(required = false) String restaurantId) {
        return menu.values().stream()
                .filter(item -> restaurantId == null || restaurantId.equals(item.restaurantId()))
                .sorted((left, right) -> left.itemId().compareTo(right.itemId())).toList();
    }

    @PostMapping("/menu")
    @ResponseStatus(HttpStatus.CREATED)
    public MenuItem createMenuItem(@RequestBody MenuItem item) {
        String id = item.itemId() == null || item.itemId().isBlank() ? "menu-" + System.nanoTime() : item.itemId();
        MenuItem created = withId(id, item);
        menu.put(id, created);
        return created;
    }

    @PutMapping("/menu")
    public MenuItem saveMenuItem(@RequestBody MenuItem item) {
        String id = item.itemId() == null || item.itemId().isBlank() ? "menu-" + System.nanoTime() : item.itemId();
        MenuItem saved = withId(id, item);
        menu.put(id, saved);
        return saved;
    }

    @PutMapping("/menu/{itemId}/availability")
    public MenuItem updateAvailability(@PathVariable String itemId, @RequestBody Availability availability) {
        MenuItem item = menu.get(itemId);
        if (item == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Menu item not found");
        MenuItem updated = new MenuItem(item.itemId(), item.restaurantId(), item.name(), item.description(), item.price(), item.category(), item.imageUrl(), availability.isAvailable(), item.isPopular(), item.prepTimeMinutes(), item.dietary(), item.calories(), item.badge(), item.customizationGroups());
        menu.put(itemId, updated);
        return updated;
    }

    @DeleteMapping("/menu/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMenuItem(@PathVariable String itemId) {
        menu.remove(itemId);
    }

    private void seedRestaurant(String id, String name, String location, String cuisine, double rating, int reviews, String deliveryTime, double fee, String image, String priceTier) {
        String imageUrl = "https://images.unsplash.com/photo-" + image + "?w=900&q=80";
        restaurants.put(id, new Restaurant(id, name, location, cuisine, rating, reviews, deliveryTime, fee, imageUrl, imageUrl, true, priceTier, 1.0));
    }

    private void seedItem(String id, String restaurantId, String name, String description, double price, String category, String image, int prepTime, boolean popular) {
        menu.put(id, new MenuItem(id, restaurantId, name, description, price, category, "https://images.unsplash.com/photo-" + image + "?w=600&q=80", true, popular, prepTime, List.of(), null, popular ? "Popular" : null, List.of()));
    }

    private MenuItem withId(String id, MenuItem item) {
        return new MenuItem(id, item.restaurantId(), item.name(), item.description(), item.price(), item.category(), item.imageUrl(), item.isAvailable(), item.isPopular(), item.prepTimeMinutes(), item.dietary(), item.calories(), item.badge(), item.customizationGroups());
    }

    public record Restaurant(
            @JsonProperty("restaurant_id") String restaurantId, String name, String location, String cuisine,
            double rating, @JsonProperty("reviews_count") int reviewsCount,
            @JsonProperty("delivery_time") String deliveryTime, @JsonProperty("delivery_fee") double deliveryFee,
            @JsonProperty("image_url") String imageUrl, @JsonProperty("banner_url") String bannerUrl,
            @JsonProperty("is_open") boolean isOpen, @JsonProperty("price_tier") String priceTier,
            @JsonProperty("surge_multiplier") double surgeMultiplier) {}

    public record MenuItem(
            @JsonProperty("item_id") String itemId, @JsonProperty("restaurant_id") String restaurantId,
            String name, String description, double price, String category, String imageUrl,
            boolean isAvailable, Boolean isPopular, int prepTimeMinutes, List<String> dietary,
            Integer calories, String badge, List<Map<String, Object>> customizationGroups) {}

    public record Availability(boolean isAvailable) {}
}