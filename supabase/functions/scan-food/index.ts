import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ── Nutrition database ────────────────────────────────────
const NUTRITION_MAP: Record<string, any> = {
  "jollof rice":          { calories:450, carbohydrates_g:72, protein_g:9,  fat_g:11, fiber_g:3, gi_level:"medium", gi_score:65, health_note:"High in carbs — watch portion size if managing blood sugar.",   serving_size:"1 plate (350g)",  common_ingredients:["long grain rice","tomatoes","onion","palm oil","seasoning"] },
  "fried rice":           { calories:520, carbohydrates_g:68, protein_g:14, fat_g:18, fiber_g:2, gi_level:"medium", gi_score:64, health_note:"Mixed vegetables add nutrients.",                                serving_size:"1 plate (350g)",  common_ingredients:["rice","vegetables","egg","soy sauce","chicken"] },
  "ofada rice":           { calories:360, carbohydrates_g:74, protein_g:8,  fat_g:4,  fiber_g:4, gi_level:"low",    gi_score:48, health_note:"Unpolished rice — lower GI, more nutrients than white rice.",   serving_size:"1 plate (300g)",  common_ingredients:["ofada rice","water","salt"] },
  "white rice":           { calories:380, carbohydrates_g:82, protein_g:7,  fat_g:3,  fiber_g:1, gi_level:"high",   gi_score:72, health_note:"High GI — always pair with protein and vegetables.",            serving_size:"1 plate (300g)",  common_ingredients:["long grain rice","water","salt"] },
  "coconut rice":         { calories:490, carbohydrates_g:70, protein_g:8,  fat_g:18, fiber_g:3, gi_level:"medium", gi_score:60, health_note:"High in healthy fats from coconut milk.",                       serving_size:"1 plate (350g)",  common_ingredients:["rice","coconut milk","tomatoes","spices"] },
  "native rice":          { calories:420, carbohydrates_g:68, protein_g:12, fat_g:14, fiber_g:3, gi_level:"medium", gi_score:62, health_note:"Rich flavour from palm oil and local spices.",                  serving_size:"1 plate (350g)",  common_ingredients:["rice","palm oil","crayfish","assorted meat"] },
  "tuwo shinkafa":        { calories:310, carbohydrates_g:72, protein_g:5,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:75, health_note:"High GI — typically eaten with soup to balance.",              serving_size:"1 wrap (300g)",   common_ingredients:["rice flour","water"] },
  "pounded yam":          { calories:330, carbohydrates_g:78, protein_g:4,  fat_g:1,  fiber_g:4, gi_level:"high",   gi_score:74, health_note:"High GI — pair with protein-rich soup to slow absorption.",    serving_size:"1 wrap (300g)",   common_ingredients:["yam"] },
  "eba":                  { calories:290, carbohydrates_g:70, protein_g:2,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:78, health_note:"Very high GI. Portion control critical for diabetics.",         serving_size:"1 wrap (250g)",   common_ingredients:["cassava flour","hot water"] },
  "garri":                { calories:290, carbohydrates_g:70, protein_g:2,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:78, health_note:"Very high GI. Same as eba — watch portions.",                  serving_size:"1 wrap (250g)",   common_ingredients:["cassava flour","hot water"] },
  "amala":                { calories:270, carbohydrates_g:63, protein_g:3,  fat_g:1,  fiber_g:5, gi_level:"medium", gi_score:60, health_note:"Lower GI than eba. Better fiber content.",                      serving_size:"1 wrap (250g)",   common_ingredients:["yam flour","hot water"] },
  "semovita":             { calories:310, carbohydrates_g:72, protein_g:8,  fat_g:2,  fiber_g:2, gi_level:"high",   gi_score:71, health_note:"High GI — pair with protein-rich soup.",                       serving_size:"1 wrap (250g)",   common_ingredients:["semolina","hot water"] },
  "fufu":                 { calories:280, carbohydrates_g:65, protein_g:2,  fat_g:1,  fiber_g:3, gi_level:"high",   gi_score:75, health_note:"Very high GI — best in small portions alongside soup.",         serving_size:"1 wrap (250g)",   common_ingredients:["cassava","water"] },
  "wheat swallow":        { calories:260, carbohydrates_g:56, protein_g:10, fat_g:2,  fiber_g:6, gi_level:"medium", gi_score:58, health_note:"Higher protein and fiber than other swallows.",                 serving_size:"1 wrap (250g)",   common_ingredients:["whole wheat flour","hot water"] },
  "oat swallow":          { calories:240, carbohydrates_g:48, protein_g:10, fat_g:4,  fiber_g:7, gi_level:"low",    gi_score:50, health_note:"Best swallow for diabetics — lowest GI option.",               serving_size:"1 wrap (250g)",   common_ingredients:["oat flour","hot water"] },
  "plantain fufu":        { calories:270, carbohydrates_g:64, protein_g:2,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:58, health_note:"Unripe plantain — better GI than cassava fufu.",               serving_size:"1 wrap (250g)",   common_ingredients:["unripe plantain","water"] },
  "tuwo masara":          { calories:290, carbohydrates_g:67, protein_g:4,  fat_g:2,  fiber_g:3, gi_level:"high",   gi_score:70, health_note:"Corn-based swallow — common in northern Nigeria.",             serving_size:"1 wrap (250g)",   common_ingredients:["corn flour","hot water"] },
  "egusi soup":           { calories:380, carbohydrates_g:12, protein_g:18, fat_g:30, fiber_g:4, gi_level:"low",    gi_score:35, health_note:"High protein and healthy fats from melon seeds.",               serving_size:"1 bowl (250g)",   common_ingredients:["egusi seeds","palm oil","leafy greens","meat","crayfish"] },
  "okra soup":            { calories:210, carbohydrates_g:14, protein_g:16, fat_g:12, fiber_g:6, gi_level:"low",    gi_score:30, health_note:"High fiber — great for digestion and blood sugar control.",     serving_size:"1 bowl (250g)",   common_ingredients:["okra","palm oil","fish","crayfish","peppers"] },
  "pepper soup":          { calories:180, carbohydrates_g:5,  protein_g:24, fat_g:7,  fiber_g:2, gi_level:"low",    gi_score:25, health_note:"Low calorie, high protein. Excellent for weight management.",   serving_size:"1 bowl (300g)",   common_ingredients:["fish or goat meat","pepper soup spice","uziza leaves","peppers"] },
  "banga soup":           { calories:420, carbohydrates_g:10, protein_g:20, fat_g:35, fiber_g:3, gi_level:"low",    gi_score:38, health_note:"Rich in palm fruit nutrients. High in saturated fat.",           serving_size:"1 bowl (250g)",   common_ingredients:["palm fruit","fish","spices","crayfish"] },
  "afang soup":           { calories:290, carbohydrates_g:8,  protein_g:22, fat_g:20, fiber_g:7, gi_level:"low",    gi_score:28, health_note:"Very high in vegetables and fiber.",                            serving_size:"1 bowl (250g)",   common_ingredients:["afang leaves","waterleaf","palm oil","meat","periwinkle"] },
  "bitter leaf soup":     { calories:310, carbohydrates_g:9,  protein_g:21, fat_g:22, fiber_g:5, gi_level:"low",    gi_score:30, health_note:"Bitter leaf has blood sugar lowering properties.",              serving_size:"1 bowl (250g)",   common_ingredients:["bitter leaf","cocoyam","palm oil","meat","crayfish"] },
  "ofe onugbu":           { calories:310, carbohydrates_g:9,  protein_g:21, fat_g:22, fiber_g:5, gi_level:"low",    gi_score:30, health_note:"Bitter leaf has blood sugar lowering properties.",              serving_size:"1 bowl (250g)",   common_ingredients:["bitter leaf","cocoyam","palm oil","meat","crayfish"] },
  "groundnut soup":       { calories:460, carbohydrates_g:14, protein_g:22, fat_g:36, fiber_g:5, gi_level:"low",    gi_score:40, health_note:"High in protein and healthy fats from groundnuts.",             serving_size:"1 bowl (250g)",   common_ingredients:["groundnut paste","tomatoes","chicken","palm oil","spices"] },
  "efo riro":             { calories:250, carbohydrates_g:10, protein_g:18, fat_g:16, fiber_g:6, gi_level:"low",    gi_score:32, health_note:"Spinach-based — excellent iron and vitamins.",                  serving_size:"1 bowl (250g)",   common_ingredients:["spinach","palm oil","assorted meat","peppers","crayfish"] },
  "ogbono soup":          { calories:350, carbohydrates_g:8,  protein_g:20, fat_g:28, fiber_g:5, gi_level:"low",    gi_score:30, health_note:"Draw soup — ogbono seeds are rich in healthy fats.",           serving_size:"1 bowl (250g)",   common_ingredients:["ogbono seeds","palm oil","meat","crayfish","leafy greens"] },
  "oha soup":             { calories:270, carbohydrates_g:11, protein_g:19, fat_g:18, fiber_g:5, gi_level:"low",    gi_score:30, health_note:"Oha leaves are rich in vitamins A and C.",                     serving_size:"1 bowl (250g)",   common_ingredients:["oha leaves","cocoyam","palm oil","assorted meat"] },
  "white soup":           { calories:220, carbohydrates_g:6,  protein_g:22, fat_g:12, fiber_g:2, gi_level:"low",    gi_score:25, health_note:"Light and protein-rich. Good for weight management.",           serving_size:"1 bowl (250g)",   common_ingredients:["fish","uziza","utazi","crayfish","pepper"] },
  "tomato stew":          { calories:180, carbohydrates_g:14, protein_g:10, fat_g:10, fiber_g:3, gi_level:"low",    gi_score:35, health_note:"Tomato-based — rich in lycopene antioxidants.",                 serving_size:"1 bowl (200g)",   common_ingredients:["tomatoes","onion","pepper","palm oil","seasoning"] },
  "chicken stew":         { calories:280, carbohydrates_g:12, protein_g:28, fat_g:14, fiber_g:2, gi_level:"low",    gi_score:35, health_note:"High protein. Good for muscle building.",                       serving_size:"1 bowl (250g)",   common_ingredients:["chicken","tomatoes","onion","pepper","palm oil"] },
  "miyan kuka":           { calories:180, carbohydrates_g:12, protein_g:14, fat_g:9,  fiber_g:6, gi_level:"low",    gi_score:28, health_note:"Baobab leaf soup — high in vitamins and minerals.",             serving_size:"1 bowl (250g)",   common_ingredients:["baobab leaves","potash","meat","crayfish"] },
  "suya":                 { calories:290, carbohydrates_g:4,  protein_g:32, fat_g:16, fiber_g:1, gi_level:"low",    gi_score:20, health_note:"High protein, very low carb. Ideal for fitness goals.",         serving_size:"1 skewer (150g)", common_ingredients:["beef","suya spice","groundnut powder","onion"] },
  "asun":                 { calories:340, carbohydrates_g:3,  protein_g:36, fat_g:20, fiber_g:1, gi_level:"low",    gi_score:15, health_note:"High protein goat meat. Watch sodium from seasoning.",          serving_size:"1 serving (180g)",common_ingredients:["goat meat","peppers","onion","spices"] },
  "grilled catfish":      { calories:220, carbohydrates_g:0,  protein_g:40, fat_g:8,  fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"Zero carb, very high protein. Great for any diet goal.",        serving_size:"1 medium (250g)", common_ingredients:["catfish","pepper","spices","seasoning"] },
  "catfish":              { calories:220, carbohydrates_g:0,  protein_g:40, fat_g:8,  fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"Zero carb, very high protein. Great for any diet goal.",        serving_size:"1 medium (250g)", common_ingredients:["catfish","pepper","spices","seasoning"] },
  "fish":                 { calories:200, carbohydrates_g:0,  protein_g:38, fat_g:6,  fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"Excellent lean protein source.",                               serving_size:"1 serving (200g)",common_ingredients:["fish","spices","seasoning"] },
  "grilled chicken":      { calories:250, carbohydrates_g:2,  protein_g:40, fat_g:9,  fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"Lean protein source — great for fitness goals.",               serving_size:"1 piece (200g)",  common_ingredients:["chicken","spices","seasoning"] },
  "fried chicken":        { calories:380, carbohydrates_g:14, protein_g:32, fat_g:22, fiber_g:1, gi_level:"medium", gi_score:45, health_note:"Higher in fat due to frying — enjoy in moderation.",            serving_size:"1 piece (200g)",  common_ingredients:["chicken","flour","egg","oil","spices"] },
  "goat meat":            { calories:260, carbohydrates_g:0,  protein_g:38, fat_g:12, fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"High protein, leaner than beef.",                              serving_size:"1 serving (200g)",common_ingredients:["goat meat","spices","seasoning"] },
  "beef":                 { calories:280, carbohydrates_g:0,  protein_g:36, fat_g:14, fiber_g:0, gi_level:"low",    gi_score:0,  health_note:"High protein. Choose lean cuts where possible.",               serving_size:"1 serving (200g)",common_ingredients:["beef","spices","seasoning"] },
  "ponmo":                { calories:120, carbohydrates_g:2,  protein_g:22, fat_g:3,  fiber_g:0, gi_level:"low",    gi_score:10, health_note:"Low calorie protein source. High in collagen.",                 serving_size:"1 serving (100g)",common_ingredients:["cow skin","spices"] },
  "nkwobi":               { calories:420, carbohydrates_g:8,  protein_g:34, fat_g:28, fiber_g:2, gi_level:"low",    gi_score:20, health_note:"High protein and fat. A rich delicacy — enjoy in moderation.", serving_size:"1 serving (200g)",common_ingredients:["cow foot","palm oil","utazi","ehuru","potash"] },
  "isi ewu":              { calories:380, carbohydrates_g:6,  protein_g:30, fat_g:26, fiber_g:2, gi_level:"low",    gi_score:18, health_note:"Goat head — rich protein delicacy. High in fat.",              serving_size:"1 serving (200g)",common_ingredients:["goat head","palm oil","utazi","crayfish","potash"] },
  "puff puff":            { calories:310, carbohydrates_g:38, protein_g:5,  fat_g:16, fiber_g:1, gi_level:"high",   gi_score:76, health_note:"Deep fried with refined carbs. High GI — enjoy occasionally.", serving_size:"5 pieces (120g)", common_ingredients:["flour","sugar","yeast","oil"] },
  "moi moi":              { calories:180, carbohydrates_g:20, protein_g:14, fat_g:6,  fiber_g:5, gi_level:"low",    gi_score:38, health_note:"Steamed and protein-rich. One of the healthiest Nigerian snacks.", serving_size:"1 wrap (150g)",common_ingredients:["black-eyed beans","egg","fish","peppers","onion"] },
  "akara":                { calories:220, carbohydrates_g:22, protein_g:12, fat_g:10, fiber_g:4, gi_level:"medium", gi_score:50, health_note:"Good source of plant protein.",                                 serving_size:"4 pieces (100g)", common_ingredients:["black-eyed beans","pepper","onion","oil"] },
  "chin chin":            { calories:480, carbohydrates_g:62, protein_g:8,  fat_g:22, fiber_g:2, gi_level:"high",   gi_score:70, health_note:"Very calorie-dense. Small portions recommended.",               serving_size:"1 cup (100g)",    common_ingredients:["flour","sugar","butter","oil"] },
  "bole":                 { calories:230, carbohydrates_g:54, protein_g:3,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Roasted plantain is healthier than fried alternatives.",        serving_size:"1 medium (200g)", common_ingredients:["plantain"] },
  "boli":                 { calories:230, carbohydrates_g:54, protein_g:3,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Roasted plantain — healthier than fried.",                      serving_size:"1 medium (200g)", common_ingredients:["plantain"] },
  "dodo":                 { calories:260, carbohydrates_g:48, protein_g:2,  fat_g:8,  fiber_g:3, gi_level:"medium", gi_score:60, health_note:"Ripe plantain — moderate GI. Healthy in reasonable portions.",  serving_size:"6 slices (150g)", common_ingredients:["ripe plantain","oil"] },
  "fried plantain":       { calories:260, carbohydrates_g:48, protein_g:2,  fat_g:8,  fiber_g:3, gi_level:"medium", gi_score:60, health_note:"Ripe plantain — moderate GI.",                                 serving_size:"6 slices (150g)", common_ingredients:["ripe plantain","oil"] },
  "roasted plantain":     { calories:230, carbohydrates_g:54, protein_g:3,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Healthier than fried — good energy source.",                   serving_size:"1 medium (200g)", common_ingredients:["plantain"] },
  "unripe plantain":      { calories:190, carbohydrates_g:44, protein_g:2,  fat_g:1,  fiber_g:5, gi_level:"low",    gi_score:40, health_note:"Low GI — excellent for diabetics. High resistant starch.",     serving_size:"1 medium (180g)", common_ingredients:["unripe plantain"] },
  "boiled plantain":      { calories:200, carbohydrates_g:48, protein_g:2,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:52, health_note:"Healthier cooking method than frying.",                        serving_size:"1 medium (200g)", common_ingredients:["plantain","water","salt"] },
  "plantain":             { calories:230, carbohydrates_g:54, protein_g:3,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Good energy source. Unripe is better for diabetics.",          serving_size:"1 medium (200g)", common_ingredients:["plantain"] },
  "groundnut":            { calories:560, carbohydrates_g:16, protein_g:26, fat_g:46, fiber_g:8, gi_level:"low",    gi_score:14, health_note:"High in healthy fats and protein. Calorie-dense.",             serving_size:"1 handful (50g)", common_ingredients:["groundnuts"] },
  "abacha":               { calories:280, carbohydrates_g:52, protein_g:4,  fat_g:8,  fiber_g:3, gi_level:"medium", gi_score:58, health_note:"African salad — nutritious with palm oil and crayfish.",        serving_size:"1 plate (200g)",  common_ingredients:["cassava","ugba","palm oil","crayfish","utazi"] },
  "african salad":        { calories:280, carbohydrates_g:52, protein_g:4,  fat_g:8,  fiber_g:3, gi_level:"medium", gi_score:58, health_note:"African salad — nutritious with palm oil and crayfish.",        serving_size:"1 plate (200g)",  common_ingredients:["cassava","ugba","palm oil","crayfish","utazi"] },
  "salad":                { calories:120, carbohydrates_g:12, protein_g:4,  fat_g:6,  fiber_g:4, gi_level:"low",    gi_score:20, health_note:"Light and nutritious. Great for weight management.",            serving_size:"1 bowl (200g)",   common_ingredients:["lettuce","tomatoes","cucumber","carrots","dressing"] },
  "beans":                { calories:280, carbohydrates_g:48, protein_g:18, fat_g:2,  fiber_g:12,gi_level:"low",    gi_score:28, health_note:"Excellent plant protein and fiber source. Great for diabetics.", serving_size:"1 plate (300g)", common_ingredients:["black-eyed beans","palm oil","onion","seasoning"] },
  "ewa agoyin":           { calories:320, carbohydrates_g:52, protein_g:18, fat_g:6,  fiber_g:12,gi_level:"low",    gi_score:30, health_note:"High fiber and protein — one of the most nutritious Nigerian meals.", serving_size:"1 plate (300g)",common_ingredients:["black-eyed beans","palm oil","onion","chilli"] },
  "gbegiri":              { calories:240, carbohydrates_g:38, protein_g:14, fat_g:6,  fiber_g:8, gi_level:"low",    gi_score:30, health_note:"Bean soup — high in plant protein and fiber.",                  serving_size:"1 bowl (250g)",   common_ingredients:["honey beans","palm oil","crayfish","seasoning"] },
  "yam porridge":         { calories:340, carbohydrates_g:68, protein_g:6,  fat_g:8,  fiber_g:5, gi_level:"medium", gi_score:58, health_note:"Good energy source — yam has lower GI than cassava.",          serving_size:"1 plate (350g)",  common_ingredients:["yam","palm oil","crayfish","peppers","seasoning"] },
  "asaro":                { calories:340, carbohydrates_g:68, protein_g:6,  fat_g:8,  fiber_g:5, gi_level:"medium", gi_score:58, health_note:"Yam porridge — nutritious and filling.",                        serving_size:"1 plate (350g)",  common_ingredients:["yam","palm oil","crayfish","peppers"] },
  "boiled yam":           { calories:280, carbohydrates_g:64, protein_g:4,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:54, health_note:"Lower GI than cassava products. Good energy source.",          serving_size:"1 plate (300g)",  common_ingredients:["yam","water","salt"] },
  "yam":                  { calories:280, carbohydrates_g:64, protein_g:4,  fat_g:1,  fiber_g:4, gi_level:"medium", gi_score:54, health_note:"Lower GI than cassava. Good energy and fiber.",                 serving_size:"1 plate (300g)",  common_ingredients:["yam","water","salt"] },
  "corn":                 { calories:180, carbohydrates_g:36, protein_g:4,  fat_g:2,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Good source of fiber and energy. Eat with protein.",            serving_size:"1 cob (150g)",    common_ingredients:["corn"] },
  "roasted corn":         { calories:180, carbohydrates_g:36, protein_g:4,  fat_g:2,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Roasted corn is a healthy snack. High in fiber.",               serving_size:"1 cob (150g)",    common_ingredients:["corn"] },
  "ogi":                  { calories:120, carbohydrates_g:26, protein_g:2,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:70, health_note:"Fermented corn porridge — high GI.",                           serving_size:"1 bowl (250ml)",  common_ingredients:["corn","water"] },
  "akamu":                { calories:120, carbohydrates_g:26, protein_g:2,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:70, health_note:"Fermented corn porridge. Often eaten with akara.",             serving_size:"1 bowl (250ml)",  common_ingredients:["corn","water"] },
  "agege bread":          { calories:320, carbohydrates_g:60, protein_g:8,  fat_g:6,  fiber_g:2, gi_level:"high",   gi_score:75, health_note:"Refined white bread — high GI. Better with protein filling.",  serving_size:"2 slices (100g)", common_ingredients:["flour","yeast","sugar","oil","salt"] },
  "bread":                { calories:280, carbohydrates_g:54, protein_g:8,  fat_g:4,  fiber_g:2, gi_level:"high",   gi_score:73, health_note:"High GI — pair with eggs or protein to slow absorption.",      serving_size:"2 slices (100g)", common_ingredients:["flour","yeast","sugar","butter","salt"] },
  "meat pie":             { calories:420, carbohydrates_g:42, protein_g:16, fat_g:22, fiber_g:2, gi_level:"high",   gi_score:68, health_note:"Pastry is high in refined carbs and fat. Occasional treat.",   serving_size:"1 pie (150g)",    common_ingredients:["flour","butter","beef","potatoes","carrots"] },
  "sausage roll":         { calories:380, carbohydrates_g:36, protein_g:12, fat_g:22, fiber_g:1, gi_level:"high",   gi_score:70, health_note:"High in fat and refined carbs. Enjoy occasionally.",           serving_size:"1 roll (120g)",   common_ingredients:["flour","butter","sausage","egg"] },
  "zobo":                 { calories:45,  carbohydrates_g:11, protein_g:0,  fat_g:0,  fiber_g:0, gi_level:"low",    gi_score:25, health_note:"Rich in antioxidants. May help lower blood pressure.",          serving_size:"1 glass (300ml)", common_ingredients:["hibiscus leaves","ginger","pineapple","sugar"] },
  "kunu":                 { calories:120, carbohydrates_g:28, protein_g:2,  fat_g:1,  fiber_g:1, gi_level:"medium", gi_score:55, health_note:"Fermented millet — contains probiotics. Watch sugar content.",  serving_size:"1 cup (300ml)",   common_ingredients:["millet","ginger","pepper","sugar"] },
  "tigernut milk":        { calories:160, carbohydrates_g:22, protein_g:3,  fat_g:7,  fiber_g:3, gi_level:"low",    gi_score:35, health_note:"Rich in resistant starch — good for gut health.",              serving_size:"1 cup (300ml)",   common_ingredients:["tigernut","water","dates"] },
  "kunu aya":             { calories:160, carbohydrates_g:22, protein_g:3,  fat_g:7,  fiber_g:3, gi_level:"low",    gi_score:35, health_note:"Tigernut milk — rich in resistant starch.",                     serving_size:"1 cup (300ml)",   common_ingredients:["tigernut","water","dates"] },
  "palm wine":            { calories:90,  carbohydrates_g:18, protein_g:1,  fat_g:0,  fiber_g:0, gi_level:"medium", gi_score:60, health_note:"Contains natural sugars and some B vitamins. Alcoholic.",      serving_size:"1 cup (300ml)",   common_ingredients:["palm sap"] },
  "jollof":               { calories:450, carbohydrates_g:72, protein_g:9,  fat_g:11, fiber_g:3, gi_level:"medium", gi_score:65, health_note:"High in carbs — watch portion size if managing blood sugar.",   serving_size:"1 plate (350g)",  common_ingredients:["rice","tomatoes","onion","palm oil"] },
  "thieboudienne":        { calories:520, carbohydrates_g:68, protein_g:22, fat_g:18, fiber_g:4, gi_level:"medium", gi_score:62, health_note:"Senegalese rice and fish — nutritious one-pot meal.",           serving_size:"1 plate (400g)",  common_ingredients:["rice","fish","tomatoes","vegetables","spices"] },
  "thiebou dieune":       { calories:520, carbohydrates_g:68, protein_g:22, fat_g:18, fiber_g:4, gi_level:"medium", gi_score:62, health_note:"Senegalese rice and fish — nutritious one-pot meal.",           serving_size:"1 plate (400g)",  common_ingredients:["rice","fish","tomatoes","vegetables","spices"] },
  "kelewele":             { calories:280, carbohydrates_g:52, protein_g:2,  fat_g:9,  fiber_g:4, gi_level:"medium", gi_score:58, health_note:"Ghanaian spiced plantain — moderate GI.",                      serving_size:"1 serving (150g)",common_ingredients:["plantain","ginger","pepper","oil","spices"] },
  "waakye":               { calories:380, carbohydrates_g:62, protein_g:14, fat_g:8,  fiber_g:8, gi_level:"medium", gi_score:55, health_note:"Ghanaian rice and beans — high fiber, good protein.",          serving_size:"1 plate (350g)",  common_ingredients:["rice","black-eyed beans","sorghum leaves"] },
  "banku":                { calories:300, carbohydrates_g:68, protein_g:4,  fat_g:2,  fiber_g:3, gi_level:"high",   gi_score:72, health_note:"Fermented corn dough — high GI. Eat with soup or stew.",       serving_size:"1 wrap (280g)",   common_ingredients:["corn flour","cassava","water"] },
  "kenkey":               { calories:290, carbohydrates_g:65, protein_g:4,  fat_g:2,  fiber_g:3, gi_level:"high",   gi_score:70, health_note:"Fermented corn — high GI. Typically paired with fish.",        serving_size:"1 wrap (250g)",   common_ingredients:["corn","water","salt"] },
  "groundnut stew":       { calories:420, carbohydrates_g:18, protein_g:24, fat_g:30, fiber_g:5, gi_level:"low",    gi_score:38, health_note:"High protein and healthy fats. Common across West Africa.",     serving_size:"1 bowl (280g)",   common_ingredients:["groundnut paste","tomatoes","chicken","spices"] },
  "egusi":                { calories:380, carbohydrates_g:12, protein_g:18, fat_g:30, fiber_g:4, gi_level:"low",    gi_score:35, health_note:"High protein and healthy fats from melon seeds.",               serving_size:"1 bowl (250g)",   common_ingredients:["egusi seeds","palm oil","leafy greens","meat"] },
  "okra":                 { calories:210, carbohydrates_g:14, protein_g:16, fat_g:12, fiber_g:6, gi_level:"low",    gi_score:30, health_note:"High fiber — great for digestion and blood sugar control.",     serving_size:"1 bowl (250g)",   common_ingredients:["okra","palm oil","fish","crayfish"] },
  "palm nut soup":        { calories:420, carbohydrates_g:10, protein_g:20, fat_g:35, fiber_g:3, gi_level:"low",    gi_score:38, health_note:"Rich in palm fruit nutrients. Common in Ghana and Nigeria.",    serving_size:"1 bowl (250g)",   common_ingredients:["palm fruit","fish","spices","crayfish"] },
  "light soup":           { calories:160, carbohydrates_g:8,  protein_g:18, fat_g:6,  fiber_g:2, gi_level:"low",    gi_score:22, health_note:"Low calorie Ghanaian soup. High protein.",                     serving_size:"1 bowl (300g)",   common_ingredients:["tomatoes","pepper","onion","meat","spices"] },
  "mafe":                 { calories:430, carbohydrates_g:16, protein_g:26, fat_g:32, fiber_g:4, gi_level:"low",    gi_score:38, health_note:"West African peanut stew — high protein and healthy fats.",    serving_size:"1 bowl (280g)",   common_ingredients:["peanut paste","tomatoes","meat","vegetables","spices"] },
  "ndole":                { calories:310, carbohydrates_g:10, protein_g:22, fat_g:20, fiber_g:6, gi_level:"low",    gi_score:28, health_note:"Cameroonian bitter leaf stew — high in protein.",               serving_size:"1 bowl (250g)",   common_ingredients:["ndole leaves","groundnuts","shrimp","meat"] },
  "rice and beans":       { calories:380, carbohydrates_g:64, protein_g:14, fat_g:6,  fiber_g:8, gi_level:"medium", gi_score:52, health_note:"Complete protein combo — rice and beans together.",             serving_size:"1 plate (350g)",  common_ingredients:["rice","beans","palm oil","seasoning"] },
  "ugali":                { calories:290, carbohydrates_g:68, protein_g:4,  fat_g:1,  fiber_g:2, gi_level:"high",   gi_score:72, health_note:"East African cornmeal — high GI. Eat with protein.",           serving_size:"1 serving (250g)",common_ingredients:["cornmeal","water","salt"] },
  "injera":               { calories:280, carbohydrates_g:58, protein_g:8,  fat_g:2,  fiber_g:4, gi_level:"medium", gi_score:55, health_note:"Ethiopian fermented flatbread — moderate GI.",                  serving_size:"2 pieces (200g)", common_ingredients:["teff flour","water","salt"] },
  // Igbo (Ibo) Specialties
  "ukwa":                 { calories:380, carbohydrates_g:48, protein_g:18, fat_g:14, fiber_g:12,gi_level:"low",    gi_score:35, health_note:"African Breadfruit — incredible fiber and protein content. Highly recommended for diabetics.", serving_size:"1 bowl (300g)",   common_ingredients:["breadfruit","dry fish","crayfish","potash"] },
  "okpa":                 { calories:420, carbohydrates_g:56, protein_g:22, fat_g:16, fiber_g:10,gi_level:"low",    gi_score:40, health_note:"Bambara Nut — very high in plant protein and very filling. Low GI energy source.",            serving_size:"1 wrap (250g)",   common_ingredients:["bambara nut flour","palm oil","pepper"] },
  "ofe akwu":             { calories:440, carbohydrates_g:12, protein_g:20, fat_g:38, fiber_g:3, gi_level:"low",    gi_score:38, health_note:"Igbo-style Banga. Rich in palm fruit oils. High in saturated fat — enjoy in moderation.",       serving_size:"1 bowl (250g)",   common_ingredients:["palm fruit","scent leaf","fish","meat","crayfish"] },
  "ofe nsala":            { calories:220, carbohydrates_g:6,  protein_g:22, fat_g:12, fiber_g:2, gi_level:"low",    gi_score:25, health_note:"White soup — very light, no palm oil. Excellent for weight management goals.",                  serving_size:"1 bowl (250g)",   common_ingredients:["fish","yam (thinner)","utazi","crayfish"] },
  "nsala":                { calories:220, carbohydrates_g:6,  protein_g:22, fat_g:12, fiber_g:2, gi_level:"low",    gi_score:25, health_note:"White soup — very light, no palm oil. Excellent for weight management goals.",                  serving_size:"1 bowl (250g)",   common_ingredients:["fish","yam (thinner)","utazi","crayfish"] },
  "ofe owerri":           { calories:310, carbohydrates_g:10, protein_g:24, fat_g:22, fiber_g:6, gi_level:"low",    gi_score:30, health_note:"Rich vegetable soup. High in vitamins A, C, and iron.",                                        serving_size:"1 bowl (250g)",   common_ingredients:["ugu leaves","okazi leaves","fish","stockfish"] },
  "ofe achara":           { calories:280, carbohydrates_g:14, protein_g:18, fat_g:18, fiber_g:5, gi_level:"low",    gi_score:35, health_note:"Specialty from Aba/Abia area. Achara grass provides excellent fiber.",                          serving_size:"1 bowl (250g)",   common_ingredients:["achara","mbe (water yam balls)","palm oil","egusi"] },
  "ji abana":             { calories:240, carbohydrates_g:52, protein_g:4,  fat_g:1,  fiber_g:6, gi_level:"low",    gi_score:45, health_note:"Water yam — lower GI than white yam. Excellent carbohydrate source for diabetics.",            serving_size:"2 slices (200g)", common_ingredients:["water yam"] },
  "ofe ugba":             { calories:340, carbohydrates_g:8,  protein_g:22, fat_g:26, fiber_g:7, gi_level:"low",    gi_score:28, health_note:"Rich in fermented oil bean seeds. High protein and healthy fats. Good for gut health.",         serving_size:"1 bowl (200g)",   common_ingredients:["ugba","palm oil","stockfish","meats"] },
  // South-South (Efik/Ibibio)
  "edikaikong":           { calories:320, carbohydrates_g:12, protein_g:24, fat_g:22, fiber_g:8, gi_level:"low",    gi_score:30, health_note:"Nutritional powerhouse. High in iron, protein, and vitamins from diverse vegetables.",          serving_size:"1 bowl (280g)",   common_ingredients:["pumpkin leaves (ugu)","waterleaf","palm oil","assorted meat","periwinkle"] },
  "fishermans soup":      { calories:240, carbohydrates_g:6,  protein_g:28, fat_g:14, fiber_g:2, gi_level:"low",    gi_score:25, health_note:"Protein-rich and highly satisfying. Low in complex carbohydrates.",                             serving_size:"1 bowl (300g)",   common_ingredients:["fresh fish","shrimp","crab","palm oil","basil leaves"] },
  // Northern (Hausa) Specialties
  "masa":                 { calories:180, carbohydrates_g:36, protein_g:3,  fat_g:4,  fiber_g:2, gi_level:"medium", gi_score:62, health_note:"Fermented rice cakes. Moderate GI — better than white bread.",                        serving_size:"3 cakes (120g)",  common_ingredients:["rice","yeast","sugar","oil"] },
  "waina":                { calories:180, carbohydrates_g:36, protein_g:3,  fat_g:4,  fiber_g:2, gi_level:"medium", gi_score:62, health_note:"Rice cakes. Moderate GI — pair with soup for a balanced meal.",                          serving_size:"3 cakes (120g)",  common_ingredients:["rice","yeast","oil"] },
  "miyan taushe":         { calories:280, carbohydrates_g:16, protein_g:12, fat_g:20, fiber_g:4, gi_level:"low",    gi_score:35, health_note:"Pumpkin soup — rich in Vitamin A and healthy fats from groundnuts.",                            serving_size:"1 bowl (250g)",   common_ingredients:["pumpkin","groundnuts","various meats","spinach"] },
  "dan wake":             { calories:320, carbohydrates_g:58, protein_g:14, fat_g:6,  fiber_g:8, gi_level:"low",    gi_score:45, health_note:"Bean flour dumplings. Good source of plant protein and fiber.",                                 serving_size:"1 bowl (250g)",   common_ingredients:["bean flour","potash","oil/pepper garnish"] },
  "fura da nono":         { calories:380, carbohydrates_g:42, protein_g:14, fat_g:18, fiber_g:4, gi_level:"medium", gi_score:58, health_note:"Millet and milk drink. Millet is high in fiber; nono provides probiotics.",                   serving_size:"1 bowl (400ml)",  common_ingredients:["millet","cow milk (nono)","sugar/dates"] },
  "kilishi":              { calories:450, carbohydrates_g:8,  protein_g:52, fat_g:24, fiber_g:1, gi_level:"low",    gi_score:25, health_note:"Extremely high protein beef snack. Very calorie-dense, watch portions.",                        serving_size:"100g",            common_ingredients:["beef strips","groundnut paste","peppers","spices"] },
  "shinkafa":             { calories:360, carbohydrates_g:78, protein_g:7,  fat_g:2,  fiber_g:1, gi_level:"high",   gi_score:72, health_note:"Standard white rice — pair with Miyan Taushe or other soups to balance GI impact.",             serving_size:"1 plate (300g)",  common_ingredients:["rice","water"] },
  "pate":                 { calories:260, carbohydrates_g:44, protein_g:8,  fat_g:6,  fiber_g:6, gi_level:"low",    gi_score:48, health_note:"Acha (Fonio) porridge. Fonio is the best grain for diabetics — very low GI and high minerals.",   serving_size:"1 bowl (300g)",   common_ingredients:["acha (fonio)","vegetables","meat","groundnuts"] },
};

// ── Fuzzy matching ────────────────────────────────────────
function getNutrition(dishName: string): any | null {
  const key = dishName.toLowerCase().trim()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9\s]/g, "");

  if (NUTRITION_MAP[key]) return { ...NUTRITION_MAP[key], matched_name: key };

  for (const [k, v] of Object.entries(NUTRITION_MAP)) {
    if (key.startsWith(k) || k.startsWith(key)) return { ...v, matched_name: k };
  }
  for (const [k, v] of Object.entries(NUTRITION_MAP)) {
    if (key.includes(k) || k.includes(key)) return { ...v, matched_name: k };
  }
  const keyWords = key.split(" ").filter((w: string) => w.length > 3);
  for (const [k, v] of Object.entries(NUTRITION_MAP)) {
    const dbWords = k.split(" ").filter((w: string) => w.length > 3);
    if (keyWords.some((w: string) => dbWords.includes(w))) return { ...v, matched_name: k };
  }
  return null;
}

// ── Layer 2.5: API Ninjas ─────────────────────────────────
async function lookupApiNinjas(dishName: string, apiKey: string): Promise<any | null> {
  try {
    console.log(`API Ninjas: looking up "${dishName}"...`);
    const url = `https://api.api-ninjas.com/v1/nutrition?query=${encodeURIComponent(dishName)}`;
    const res = await fetch(url, { headers: { "X-Api-Key": apiKey } });

    if (!res.ok) { console.error(`API Ninjas error: ${res.status}`); return null; }

    const data = await res.json();
    if (!data || data.length === 0) { console.log("API Ninjas: no results"); return null; }

    // Aggregate all items returned (handles combo dishes like "rice and chicken")
    const totals = data.reduce((acc: any, item: any) => ({
      calories:        acc.calories        + (item.calories              || 0),
      carbohydrates_g: acc.carbohydrates_g + (item.carbohydrates_total_g || 0),
      protein_g:       acc.protein_g       + (item.protein_g             || 0),
      fat_g:           acc.fat_g           + (item.fat_total_g           || 0),
      fiber_g:         acc.fiber_g         + (item.fiber_g               || 0),
    }), { calories: 0, carbohydrates_g: 0, protein_g: 0, fat_g: 0, fiber_g: 0 });

    const gi_level = totals.carbohydrates_g > 55 ? "high"
      : totals.carbohydrates_g > 25 ? "medium" : "low";
    const gi_score = gi_level === "high" ? 70 : gi_level === "medium" ? 52 : 28;
    const health_note = gi_level === "high"
      ? "High in carbohydrates — watch portion size if managing blood sugar."
      : gi_level === "medium"
        ? "Moderate carbohydrate content — balance with protein and vegetables."
        : "Lower carb option — good for blood sugar management.";

    console.log(`API Ninjas found: ${data[0].name} (${Math.round(totals.calories)} kcal)`);

    return {
      calories:           Math.round(totals.calories),
      carbohydrates_g:    Math.round(totals.carbohydrates_g),
      protein_g:          Math.round(totals.protein_g),
      fat_g:              Math.round(totals.fat_g),
      fiber_g:            Math.round(totals.fiber_g),
      gi_level,
      gi_score,
      health_note,
      serving_size:       "1 standard serving",
      common_ingredients: [],
      matched_name:       data[0].name,
    };
  } catch (e: any) {
    console.error("API Ninjas exception:", e.message);
    return null;
  }
}

// ── Roboflow call (reusable) ──────────────────────────────
async function callRoboflow(
  imageBase64: string,
  apiKey: string,
  modelEndpoint: string
): Promise<{ dish: string; confidence: number; model: string } | null> {
  try {
    const response = await fetch(
      `https://detect.roboflow.com/${modelEndpoint}?api_key=${apiKey}&confidence=40&overlap=30`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: imageBase64,
      }
    );
    if (!response.ok) {
      console.error(`Roboflow [${modelEndpoint}] error:`, response.status, await response.text());
      return null;
    }
    const data = await response.json();
    if (!data.predictions || data.predictions.length === 0) return null;
    const best = data.predictions.reduce((a: any, b: any) =>
      a.confidence > b.confidence ? a : b
    );
    if (best.confidence < 0.45) return null;
    return { dish: best.class, confidence: best.confidence, model: modelEndpoint };
  } catch (e: any) {
    console.error(`Roboflow [${modelEndpoint}] exception:`, e.message);
    return null;
  }
}

// ── Layer 1: Both Roboflow models in parallel ─────────────
async function detectWithRoboflow(
  imageBase64: string,
  apiKey: string
): Promise<{ dish: string; confidence: number; model: string } | null> {
  console.log("Layer 1: Running both Roboflow models in parallel...");
  const [result1, result2] = await Promise.all([
    callRoboflow(imageBase64, apiKey, "nigeria-food-hsihw/1"),
    callRoboflow(imageBase64, apiKey, "west-africa-food-detection-0qe3m/1"),
  ]);
  console.log("Model 1 (Nigerian):", result1
    ? `${result1.dish} (${(result1.confidence * 100).toFixed(1)}%)` : "no result");
  console.log("Model 2 (West African):", result2
    ? `${result2.dish} (${(result2.confidence * 100).toFixed(1)}%)` : "no result");

  if (result1 && result2) return result1.confidence >= result2.confidence ? result1 : result2;
  return result1 || result2 || null;
}

// ── Layer 3: Claude Vision fallback ──────────────────────
async function detectWithClaude(
  imageBase64: string,
  mediaType: string,
  apiKey: string
): Promise<any | null> {
  try {
    console.log("Layer 3: Falling back to Claude Vision...");
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
            {
              type: "text",
              text: `You are a Nigerian and West African food nutrition expert.
Analyze this food image and respond ONLY with raw JSON — no markdown, no code fences.

If identified:
{"identified":true,"dish_name":"Jollof Rice","confidence":"high","serving_size":"1 plate (350g)","calories":450,"carbohydrates_g":72,"protein_g":9,"fat_g":11,"fiber_g":3,"gi_level":"medium","gi_score":65,"health_note":"High in carbs.","common_ingredients":["rice","tomatoes"]}

If not identified:
{"identified":false,"message":"Could not identify a Nigerian or African dish."}

gi_level must be "low", "medium", or "high". All numeric fields must be numbers.`,
            },
          ],
        }],
      }),
    });
    if (!response.ok) { console.error("Claude error:", response.status, await response.text()); return null; }
    const data = await response.json();
    const raw = data.content?.[0]?.text?.trim();
    if (!raw) return null;
    try { return JSON.parse(raw); }
    catch { return JSON.parse(raw.replace(/```json/g, "").replace(/```/g, "").trim()); }
  } catch (e: any) {
    console.error("Claude exception:", e.message);
    return null;
  }
}

// ── Main handler ──────────────────────────────────────────
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const ROBOFLOW_API_KEY  = Deno.env.get("ROBOFLOW_API_KEY");
    const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");
    const NINJA_API_KEY     = Deno.env.get("NINJA_API_KEY");

    const { imageBase64, mediaType } = await req.json();
    if (!imageBase64) return new Response(
      JSON.stringify({ error: "imageBase64 is required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

    let result: any = null;

    // ── LAYER 1: Roboflow identification ─────────────────
    if (ROBOFLOW_API_KEY) {
      const rf = await detectWithRoboflow(imageBase64, ROBOFLOW_API_KEY);

      if (rf) {
        const dishLabel = rf.dish.split(" ")
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        const confidenceLabel = rf.confidence > 0.85 ? "high"
          : rf.confidence > 0.65 ? "medium" : "low";
        const sourceLabel = rf.model.includes("west")
          ? "roboflow-west-africa" : "roboflow-nigeria";

        // ── LAYER 2: Local DB lookup ──────────────────────
        const localData = getNutrition(rf.dish);
        if (localData) {
          const { matched_name, ...nutritionData } = localData;
          console.log(`Local DB hit: "${rf.dish}" → matched "${matched_name}"`);
          result = { identified: true, dish_name: dishLabel, confidence: confidenceLabel, source: sourceLabel, ...nutritionData };
        }
        // ── LAYER 2.5: API Ninjas ─────────────────────────
        else if (NINJA_API_KEY) {
          console.log(`Local DB miss for "${rf.dish}" — trying API Ninjas...`);
          const ninjaData = await lookupApiNinjas(rf.dish, NINJA_API_KEY);
          if (ninjaData) {
            const { matched_name, ...nutritionData } = ninjaData;
            console.log(`API Ninjas hit for "${rf.dish}"`);
            result = { identified: true, dish_name: dishLabel, confidence: confidenceLabel, source: "api-ninjas", ...nutritionData };
          } else {
            console.log(`API Ninjas miss — falling back to Claude`);
          }
        } else {
          console.log(`Local DB miss, no NINJA_API_KEY — falling back to Claude`);
        }
      }
    }

    // ── LAYER 3: Claude Vision (final fallback) ───────────
    if (!result && ANTHROPIC_API_KEY) {
      const claude: any = await detectWithClaude(
        imageBase64, mediaType || "image/jpeg", ANTHROPIC_API_KEY
      );
      if (claude) result = { ...claude, source: "claude" };
    }

    if (!result) return new Response(
      JSON.stringify({ identified: false, message: "Could not identify a Nigerian or African dish. Try a clearer photo." }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Unhandled error:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});