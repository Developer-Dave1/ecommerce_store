-- Preserve existing products and inventory when the catalog seed is rerun.
INSERT INTO products (product_name, price, quantity, image_url, product_type, description) VALUES
    ('Classic Hoodie', 39.99, 25, '/images/products/classichoodie.jpeg', 'clothing', 'Finally block out your neighbors saxophone practice, your coworkers loud phone calls, and that one mystery bird outside your window at 5 a.m. Slip these on, and enjoy your own personal silent movie — starring you, ignoring the world.'),
    ('Wireless Mouse', 24.99, 50, '/images/products/wirelessmouse-essentials.jpg', 'electronics', ' Finally cut the cord — no more getting tangled like last nights spaghetti. Smooth, fast, and so precise it might just help you finally hit "save" instead of "close without saving." Your desks new best friend.'),
    ('USB-C Charger 65W', 29.99, 40, '/images/products/usbcharger-essentials-v2.jpg', 'electronics', 'No description need here. You know what it does and you know you need it.'),
    ('Noise Cancelling Headphones', 89.95, 15, '/images/products/headphones-essentials.jpg', 'electronics', 'Finally block out your neighbors saxophone practice, your coworkers loud phone calls, and that one mystery bird outside your window at 5 a.m. Slip these on, and enjoy your own personal silent movie — starring you, ignoring the world.'),
    ('Stainless Steel Water Bottle', 19.99, 60, '/images/products/waterbottle.jpeg', 'wellness', 'This sleek stainless steel water bottle keeps your drinks icy cold or lava-level hot for hours — because nobody likes lukewarm coffee or sad, tepid water. Take it to the gym, the office, or on your quest to finally fold that pile of laundry. Hydrate like a champ!'),
    ('Laptop Backpack', 49.99, 20, '/images/products/backpack-essentials.jpg', 'general', 'Carries your laptop, snacks, and questionable life choices — all in one sleek, comfy package. Great for commuting, traveling, or just pretending youre organized. Bonus: it makes you look like you actually know where youre going.'),
    ('Yoga Mat', 25.00, 30, '/images/products/yogamat-essentials.jpg', 'wellness', 'Look, its a yoga mat. Its not going to align your chakras for you or whisper sweet “oms” in your ear — but it will keep your knees from crying during cat-cow'),
    ('Bluetooth Speaker', 34.99, 10, '/images/products/bluetoothspeaker-essentials.jpg', 'electronics', 'Turns any room, park, or shower into your personal concert venue. Crisp sound, deep bass, and zero awkward aux cord fights. Just beware: once you hit play, your friends might never leave.'),
    ('Portable SSD 1TB', 99.99, 0, '/images/products/ssdharddrive-essentials-v2.jpg', 'electronics', 'Tiny enough to fit in your pocket, but big enough to hold all your photos, movies, unfinished novels, and that giant folder labeled "Important Stuff." Sure it is. Anyway, fast, sleek, and so reliable you will wonder why you ever trusted those old dusty hard drives.'),
    ('USB-C Hub', 34.99, 28, '/images/products/usb-c-hub.jpg', 'electronics', 'Give your laptop a few extra ports for your monitor, flash drive, and the cable you keep plugging in upside down.'),
    ('Wireless Earbuds', 49.99, 32, '/images/products/wireless-earbuds.jpg', 'electronics', 'Pocket-sized earbuds with a charging case for commutes, playlists, and the podcast you swear you will finish this week.'),
    ('Compact Mechanical Keyboard', 69.99, 18, '/images/products/compact-mechanical-keyboard.jpg', 'electronics', 'A compact mechanical keyboard with room for arrow keys and just enough desk space left over for your coffee.'),
    ('Adjustable Laptop Stand', 39.99, 24, '/images/products/adjustable-laptop-stand.jpg', 'general', 'Raise your laptop to a more comfortable height and finally retire the stack of books holding up your screen.'),
    ('Magnetic Wireless Charging Pad', 24.99, 35, '/images/products/magnetic-wireless-charging-pad.jpg', 'electronics', 'A slim charging pad that snaps onto compatible phones. Handy when your bedtime routine already has enough steps.'),
    ('Classic Crewneck Sweatshirt', 34.99, 30, '/images/products/classic-crewneck-sweatshirt.jpg', 'clothing', 'A soft charcoal crewneck for chilly mornings, drafty offices, and errands that somehow turn into brunch.'),
    ('Everyday Cap', 19.99, 36, '/images/products/everyday-cap.jpg', 'clothing', 'An adjustable black cotton cap for sunny walks and mornings when your hair has its own plans.'),
    ('Insulated Travel Mug', 24.99, 42, '/images/products/insulated-travel-mug.jpg', 'wellness', 'An insulated mug with a sipping lid for the coffee you brew at home and remember to drink three meetings later.'),
    ('Resistance Band Set', 22.99, 26, '/images/products/resistance-band-set.jpg', 'wellness', 'Three fabric loop bands with different resistance levels. They fit in a drawer and never ask you to sign a gym contract.'),
    ('Desk Mat', 21.99, 30, '/images/products/desk-mat.jpg', 'general', 'A charcoal desk mat with stitched edges and space for your keyboard and mouse. Crumbs will feel right at home, too.'),
    ('Tech Organizer Pouch', 24.99, 25, '/images/products/tech-organizer-pouch.jpg', 'general', 'A zippered pouch for chargers, cables, and the adapters you only seem to need when they are at home.')
ON CONFLICT (product_name) DO NOTHING;

-- Update legacy catalog images while preserving custom image URLs.
UPDATE products
SET image_url = branded_images.new_url
FROM (VALUES
    ('Laptop Backpack', 'images/products/backpack.jpg', '/images/products/backpack-essentials.jpg'),
    ('Yoga Mat', 'images/products/yogamat.jpg', '/images/products/yogamat-essentials.jpg'),
    ('Wireless Mouse', 'images/products/wirelessmouse.jpg', '/images/products/wirelessmouse-essentials.jpg'),
    ('USB-C Charger 65W', 'images/products/usbcharger.jpg', '/images/products/usbcharger-essentials-v2.jpg'),
    ('USB-C Charger 65W', 'images/products/usbcharger-essentials.jpg', '/images/products/usbcharger-essentials-v2.jpg'),
    ('Noise Cancelling Headphones', 'images/products/headphones.jpeg', '/images/products/headphones-essentials.jpg'),
    ('Portable SSD 1TB', 'images/products/ssdharddrive.jpg', '/images/products/ssdharddrive-essentials-v2.jpg'),
    ('Portable SSD 1TB', 'images/products/ssdharddrive-essentials.jpg', '/images/products/ssdharddrive-essentials-v2.jpg'),
    ('Bluetooth Speaker', 'images/products/bluetoothspeaker.jpg', '/images/products/bluetoothspeaker-essentials.jpg')
) AS branded_images (product_name, old_path, new_url)
WHERE products.product_name = branded_images.product_name
  AND ltrim(btrim(products.image_url), '/') = branded_images.old_path;

-- Fictional reviews for the sample catalog. They are not tied to customer accounts.
WITH sample_reviews (product_name, username, comment) AS (
    VALUES
        ('Classic Hoodie', 'Demo reviewer Alex', 'Soft on the inside. The cuffs stayed snug after a wash.'),
        ('Classic Hoodie', 'Demo reviewer Sam', 'Good for layering. I would size up for a looser fit.'),
        ('Wireless Mouse', 'Demo reviewer Alex', 'Tracks smoothly on my desk and fits easily in my laptop bag.'),
        ('Wireless Mouse', 'Demo reviewer Sam', 'The scroll wheel is easy to control when working through long documents.'),
        ('USB-C Charger 65W', 'Demo reviewer Alex', 'Compact enough to leave in my work bag during the week.'),
        ('USB-C Charger 65W', 'Demo reviewer Sam', 'Handy at my desk, though the wall plug takes up some space on my power strip.'),
        ('Noise Cancelling Headphones', 'Demo reviewer Alex', 'Takes the edge off background chatter on my commute.'),
        ('Noise Cancelling Headphones', 'Demo reviewer Sam', 'The ear cups are comfortable, though they get warm on longer calls.'),
        ('Stainless Steel Water Bottle', 'Demo reviewer Alex', 'My water is still cool by the end of the afternoon.'),
        ('Stainless Steel Water Bottle', 'Demo reviewer Sam', 'The loop on the lid makes it easy to carry on walks.'),
        ('Laptop Backpack', 'Demo reviewer Alex', 'The laptop sleeve keeps my computer away from the rest of my stuff.'),
        ('Laptop Backpack', 'Demo reviewer Sam', 'Fits my commute essentials. A bigger side pocket would be handy.'),
        ('Yoga Mat', 'Demo reviewer Alex', 'Comfortable on my knees during floor exercises.'),
        ('Yoga Mat', 'Demo reviewer Sam', 'Easy to roll up and tuck next to my bookshelf.'),
        ('Bluetooth Speaker', 'Demo reviewer Alex', 'Sounds clear at the volume I use in the kitchen.'),
        ('Bluetooth Speaker', 'Demo reviewer Sam', 'Easy to move from room to room when I am tidying up.'),
        ('Portable SSD 1TB', 'Demo reviewer Alex', 'Small enough to keep with my camera gear for backups.'),
        ('Portable SSD 1TB', 'Demo reviewer Sam', 'Useful for moving photo folders between my laptop and desktop.'),
        ('USB-C Hub', 'Demo reviewer Alex', 'Lets me connect my monitor and a flash drive at the same time.'),
        ('USB-C Hub', 'Demo reviewer Sam', 'Works well on a desk. The short lead is awkward when my laptop is on a stand.'),
        ('Wireless Earbuds', 'Demo reviewer Alex', 'The case slips into the small pocket of my bag.'),
        ('Wireless Earbuds', 'Demo reviewer Sam', 'Good for podcasts while walking. It took a little adjusting to get a snug fit.'),
        ('Compact Mechanical Keyboard', 'Demo reviewer Alex', 'Gives me more room for the mouse without giving up the arrow keys.'),
        ('Compact Mechanical Keyboard', 'Demo reviewer Sam', 'Nice to type on, though the keys are louder than my laptop keyboard.'),
        ('Adjustable Laptop Stand', 'Demo reviewer Alex', 'Gets my screen closer to eye level when I use a separate keyboard.'),
        ('Adjustable Laptop Stand', 'Demo reviewer Sam', 'The base feels steady on my desk and folds down when I need the space.'),
        ('Magnetic Wireless Charging Pad', 'Demo reviewer Alex', 'Easy to line up on my nightstand in the dark.'),
        ('Magnetic Wireless Charging Pad', 'Demo reviewer Sam', 'Holds nicely on my phone once I take off my thick case.'),
        ('Classic Crewneck Sweatshirt', 'Demo reviewer Alex', 'The charcoal color goes with most of my clothes.'),
        ('Classic Crewneck Sweatshirt', 'Demo reviewer Sam', 'Warm enough for my drafty office and easy to throw on over a tee.'),
        ('Everyday Cap', 'Demo reviewer Alex', 'The back strap is easy to adjust and stays put on walks.'),
        ('Everyday Cap', 'Demo reviewer Sam', 'The brim shades my eyes without feeling oversized.'),
        ('Insulated Travel Mug', 'Demo reviewer Alex', 'Keeps my coffee warm through the morning commute.'),
        ('Insulated Travel Mug', 'Demo reviewer Sam', 'Feels comfortable to hold. I rinse the sipping lid as soon as I get home.'),
        ('Resistance Band Set', 'Demo reviewer Alex', 'The lighter loop is good for warmups before leg day.'),
        ('Resistance Band Set', 'Demo reviewer Sam', 'The fabric stays in place better than my old rubber loops.'),
        ('Desk Mat', 'Demo reviewer Alex', 'Fits both my keyboard and mouse and gives my wrists a softer surface.'),
        ('Desk Mat', 'Demo reviewer Sam', 'The stitched edge sits flat. Dust is easy to spot on the charcoal fabric.'),
        ('Tech Organizer Pouch', 'Demo reviewer Alex', 'Keeps my charger and spare cables from getting tangled in my bag.'),
        ('Tech Organizer Pouch', 'Demo reviewer Sam', 'The zipper opens wide enough to find the tiny adapters at the bottom.')
)
INSERT INTO reviews (product_id, username, comment)
SELECT products.id, sample_reviews.username, sample_reviews.comment
FROM sample_reviews
JOIN products USING (product_name)
WHERE NOT EXISTS (
    SELECT 1
    FROM reviews
    WHERE reviews.product_id = products.id
      AND reviews.user_id IS NULL
      AND reviews.username = sample_reviews.username
      AND reviews.comment = sample_reviews.comment
);
