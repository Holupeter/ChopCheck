# 🥗 ChopCheck

**AI-Powered Nutrition Companion for West African Cuisine.**

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

ChopCheck is a modern, high-performance meal-tracking application designed specifically for the diverse culinary landscape of West Africa. Leveraging multiple layers of Artificial Intelligence, it bridges the gap between traditional cultural dishes and scientific calorie/macro tracking.

---

## ✨ Key Features

### 🔍 Multi-Layer AI Food Scanner
Recognize complex Nigerian dishes with high precision. Our scanning engine operates in three layers:
1.  **Roboflow Computer Vision**: Specialized models trained on thousands of Nigerian food images (Jollof, Egusi, Amala, etc.).
2.  **API Ninjas Nutrition**: Global fallback for ingredient-level analysis and calorie estimation.
3.  **Claude 4.5 Vision (Agentic Layer)**: Advanced LLM fallback that can contextually identify even the most niche regional delicacies (e.g., Igbo soups, Hausa swallows) from an image.

### 🩺 Diabetic Mode
A dedicated safety layer for users managing blood sugar.
- **GI Scoring**: Instant Glycaemic Index classification (Low, Medium, High).
- **Proactive Warnings**: Visual alerts and "Log anyway" warnings for high-GI meals.
- **Clinical Guidance**: Custom advice on portion control and food swapping (e.g., swapping Eba for Oat swallow).

### 🇳🇬 Regional Nutrition Database
Extensively mapped nutritional profiles for hundreds of dishes:
- **Igbo**: Ukwa, Okpa, Ofe Akwu, Ofe Nsala/White Soup, Nkwobi, Ji Abana.
- **Hausa**: Masa/Waina, Miyan Taushe, Dan Wake, Fura da Nono, Kilishi.
- **Yoruba**: Amala/Abula, Efo Riro, Asun, Jollof/Fried Rice.
- **South-South**: Edikaikong, Afang, Fisherman's Soup.

### 🔒 Privacy-First Experience
Your data stays on your machine.
- **Local Personlization**: User names and settings are stored via `localStorage`.
- **Stateless Edge Functions**: Image processing happens in secure, ephemeral Supabase Edge Functions.

---

## 🛠️ Tech Stack

- **Frontend**: React 19 + Vite (ESM)
- **Styling**: Vanilla CSS (Global Design System with HSL tokens)
- **Backend**: Supabase Edge Functions (Deno Runtime)
- **AI Models**: Roboflow, Claude Vision (Anthropic), API Ninjas
- **State Management**: React Context (DiabetesProvider) & Custom Hooks (`useMealLog`)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Supabase CLI

### Environment Setup

Create a `.env` file in the root:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

For the Supabase Edge Function (`scan-food`), configure the secrets using the Supabase CLI:
```bash
supabase secrets set ROBOFLOW_API_KEY=your_key
supabase secrets set ANTHROPIC_API_KEY=your_key
supabase secrets set NINJA_API_KEY=your_key
```

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/chopcheck.git

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 🏗️ Architecture

### AI Scanning Workflow (Layers)
ChopCheck doesn't rely on a single source of truth. The scanning logic follows a redundancy pattern:
1.  **Detection**: Roboflow identifies the dish (e.g., "Pounded Yam").
2.  **Lookup**: The app checks the internal **NUTRITION_MAP** for authoritative regional data.
3.  **Third-Party**: If internal lookup fails, it queries **API Ninjas**.
4.  **Intelligence**: If detection fails entirely, **Claude Vision** analyzes the image to estimate nutrition from absolute visual cues.

---

## 🎨 UI/UX Philosophy
- **Rich Aesthetics**: Vibrant greens and dark-mode "Glassmorphism" for a premium feel.
- **Micro-interactions**: Spring animations and toast notifications for smooth feedback.
- **Accessibility**: High-contrast badges for GI status and clear typography.

---

## 🤝 Contributing
Contributions are welcome. Please read the contribution guidelines first.

## 📄 License
MIT License. Created with ❤️ for Nigeria and beyond.
