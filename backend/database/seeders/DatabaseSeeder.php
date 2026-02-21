<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Setting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Admin User
        User::create([
            'name' => 'Admin',
            'email' => 'admin@pmo.pk',
            'password' => 'password',
            'phone' => '03001234567',
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create Test Customer
        User::create([
            'name' => 'Test Customer',
            'email' => 'customer@test.com',
            'password' => 'password',
            'phone' => '03009876543',
            'role' => 'customer',
            'is_active' => true,
        ]);

        // Create Categories (based on physioshop.pk structure)
        $categories = [
            [
                'name' => 'Electrotherapy',
                'slug' => 'electrotherapy',
                'description' => 'Electrotherapy equipment and devices',
                'children' => [
                    ['name' => 'Ultrasound Machines', 'slug' => 'ultrasound-machines'],
                    ['name' => 'TENS/EMS Units', 'slug' => 'tens-ems-units'],
                    ['name' => 'Heating Pads', 'slug' => 'heating-pads'],
                    ['name' => 'Laser Therapy', 'slug' => 'laser-therapy'],
                ]
            ],
            [
                'name' => 'Physiotherapy Products',
                'slug' => 'physiotherapy-products',
                'description' => 'Professional physiotherapy equipment',
                'children' => [
                    ['name' => 'Kinesiology Tapes', 'slug' => 'kinesiology-tapes'],
                    ['name' => 'Foam Rollers', 'slug' => 'foam-rollers'],
                    ['name' => 'Exercise Bands', 'slug' => 'exercise-bands'],
                    ['name' => 'Rehabilitation Equipment', 'slug' => 'rehabilitation-equipment'],
                ]
            ],
            [
                'name' => 'Healthcare Products',
                'slug' => 'healthcare-products',
                'description' => 'General healthcare and medical supplies',
                'children' => [
                    ['name' => 'Wheelchairs', 'slug' => 'wheelchairs'],
                    ['name' => 'Walking Aids', 'slug' => 'walking-aids'],
                    ['name' => 'Blood Pressure Monitors', 'slug' => 'blood-pressure-monitors'],
                    ['name' => 'Pulse Oximeters', 'slug' => 'pulse-oximeters'],
                ]
            ],
            [
                'name' => 'Gym & Fitness',
                'slug' => 'gym-fitness',
                'description' => 'Fitness and gym equipment',
                'children' => [
                    ['name' => 'Exercise Bikes', 'slug' => 'exercise-bikes'],
                    ['name' => 'Treadmills', 'slug' => 'treadmills'],
                    ['name' => 'Dumbbells & Weights', 'slug' => 'dumbbells-weights'],
                    ['name' => 'Yoga Accessories', 'slug' => 'yoga-accessories'],
                ]
            ],
            [
                'name' => 'Medical Products',
                'slug' => 'medical-products',
                'description' => 'Medical supplies and equipment',
                'children' => [
                    ['name' => 'Face Masks', 'slug' => 'face-masks'],
                    ['name' => 'Thermometers', 'slug' => 'thermometers'],
                    ['name' => 'First Aid Kits', 'slug' => 'first-aid-kits'],
                    ['name' => 'Nebulizers', 'slug' => 'nebulizers'],
                ]
            ],
        ];

        foreach ($categories as $index => $catData) {
            $parent = Category::create([
                'name' => $catData['name'],
                'slug' => $catData['slug'],
                'description' => $catData['description'],
                'sort_order' => $index,
                'is_active' => true,
            ]);

            foreach ($catData['children'] as $childIndex => $child) {
                Category::create([
                    'name' => $child['name'],
                    'slug' => $child['slug'],
                    'parent_id' => $parent->id,
                    'sort_order' => $childIndex,
                    'is_active' => true,
                ]);
            }
        }

        // Create Sample Products
        $sampleProducts = [
            [
                'name' => 'Digital Ultrasound Therapy Machine',
                'category' => 'ultrasound-machines',
                'price' => 25000,
                'sale_price' => 22000,
                'description' => 'Professional grade digital ultrasound therapy machine for physiotherapy clinics.',
                'is_featured' => true,
            ],
            [
                'name' => 'TENS Machine - 4 Channel',
                'category' => 'tens-ems-units',
                'price' => 8500,
                'sale_price' => null,
                'description' => 'Four channel TENS machine for pain relief and muscle stimulation.',
                'is_featured' => true,
            ],
            [
                'name' => 'Kinesiology Tape Roll (5m)',
                'category' => 'kinesiology-tapes',
                'price' => 650,
                'sale_price' => 550,
                'description' => 'High-quality kinesiology tape for sports and rehabilitation.',
                'is_featured' => false,
            ],
            [
                'name' => 'Premium Foam Roller 90cm',
                'category' => 'foam-rollers',
                'price' => 3500,
                'sale_price' => null,
                'description' => 'High-density foam roller for deep tissue massage and rehabilitation.',
                'is_featured' => true,
            ],
            [
                'name' => 'Electric Heating Pad',
                'category' => 'heating-pads',
                'price' => 2500,
                'sale_price' => 2200,
                'description' => 'Electric heating pad with multiple temperature settings.',
                'is_featured' => false,
            ],
            [
                'name' => 'Foldable Wheelchair',
                'category' => 'wheelchairs',
                'price' => 18000,
                'sale_price' => 16500,
                'description' => 'Lightweight foldable wheelchair for easy transport.',
                'is_featured' => true,
            ],
            [
                'name' => 'Digital Blood Pressure Monitor',
                'category' => 'blood-pressure-monitors',
                'price' => 4500,
                'sale_price' => null,
                'description' => 'Automatic digital blood pressure monitor with memory function.',
                'is_featured' => true,
            ],
            [
                'name' => 'Resistance Bands Set',
                'category' => 'exercise-bands',
                'price' => 1800,
                'sale_price' => 1500,
                'description' => 'Set of 5 resistance bands with different strengths.',
                'is_featured' => false,
            ],
            [
                'name' => 'Pulse Oximeter',
                'category' => 'pulse-oximeters',
                'price' => 2000,
                'sale_price' => 1800,
                'description' => 'Fingertip pulse oximeter for measuring oxygen saturation.',
                'is_featured' => true,
            ],
            [
                'name' => 'Yoga Mat Premium',
                'category' => 'yoga-accessories',
                'price' => 2500,
                'sale_price' => null,
                'description' => 'Non-slip premium yoga mat with carrying strap.',
                'is_featured' => false,
            ],
        ];

        foreach ($sampleProducts as $productData) {
            $category = Category::where('slug', $productData['category'])->first();

            if ($category) {
                Product::create([
                    'name' => $productData['name'],
                    'slug' => Str::slug($productData['name']),
                    'sku' => 'PMO-' . strtoupper(Str::random(6)),
                    'category_id' => $category->id,
                    'price' => $productData['price'],
                    'sale_price' => $productData['sale_price'],
                    'short_description' => substr($productData['description'], 0, 100),
                    'description' => $productData['description'],
                    'stock_quantity' => rand(5, 50),
                    'stock_status' => 'in_stock',
                    'is_featured' => $productData['is_featured'],
                    'is_active' => true,
                ]);
            }
        }

        // Create Default Settings
        $settings = [
            ['key' => 'store_name', 'value' => 'PMO - Pakistan Made Online', 'group' => 'store'],
            ['key' => 'store_email', 'value' => 'info@pmo.pk', 'group' => 'store'],
            ['key' => 'store_phone', 'value' => '+92 300 1234567', 'group' => 'store'],
            ['key' => 'store_address', 'value' => 'Lahore, Pakistan', 'group' => 'store'],
            ['key' => 'currency', 'value' => 'PKR', 'group' => 'store'],
            ['key' => 'currency_symbol', 'value' => 'Rs.', 'group' => 'store'],
            ['key' => 'cod_enabled', 'value' => '1', 'group' => 'payment'],
            ['key' => 'jazzcash_enabled', 'value' => '0', 'group' => 'payment'],
            ['key' => 'easypaisa_enabled', 'value' => '0', 'group' => 'payment'],
        ];

        foreach ($settings as $setting) {
            Setting::create($setting);
        }
    }
}
