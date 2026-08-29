# Personal Gemini Journal

Personal Gemini Journal is a serene, minimalist personal journaling sanctuary powered by **Gemini 3.6 Flash** and **Google Cloud Firestore**. It combines introspective daily writing with AI cognitive reflection mirrors, prompt starters (Intentions, Gratitude, Evening Review, Decisions), procedural Web Audio focus soundscapes, emotional mood auras, and private owner-bound cloud isolation.

---

## 🏗️ Architecture & Core Pillars

- **User Identity**: Firebase Authentication with Federated Google Sign-In (zero custom password handling).
- **Backend Storage**: Google Cloud Firestore with owner-isolated security rules (`request.auth.uid == userId`).
- **Journal Canvas**: Date stamps, weather indicators, mood intensity sliders, markdown toolbar, and quick reflection starters.
- **AI Cognitive Mirror**: Multi-turn reflection companion supporting 5 specialized lenses:
  - 🌸 **Compassionate Listener** (Warmth & emotional validation)
  - 🏛️ **Stoic Philosopher** (Resilience & dichotomy of control)
  - 🔍 **Socratic Inquirer** (Examining root assumptions)
  - ⚡ **Creative Catalyst** (Metaphorical & lateral exploration)
  - 🎯 **Strategic Architect** (Clarity, leverage & 24h commitments)
- **Resilient AI Pipeline**: 4-tier model fallback ladder (`gemini-3.6-flash` &rarr; `gemini-3.1-flash-lite` &rarr; `gemini-flash-latest` &rarr; `gemini-3.7-flash`).
- **Procedural Soundscapes**: 100% client-side Web Audio synthesis (10Hz Alpha Waves, 528Hz Solfeggio, Rain, Hearth embers).
- **Weekly Mind Digest**: Multi-entry psychological trajectory synthesis highlighting dominant themes and emotional growth.
- **Privacy & Verification Hub**: In-app threat model analysis (5 Threat Zones) and interactive test walkthroughs.

---

## 🔒 1. Firestore Security Rules

To enforce strict user data isolation and eliminate cross-user leakage, deploy the following security rules to Cloud Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Default Deny Catch-All
    match /{document=**} {
      allow read, write: if false;
    }

    // Isolated User Journal Vault
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🔑 2. Secret Management Setup (Google Cloud Secret Manager)

Store the Gemini API key in Google Cloud Secret Manager and grant the Cloud Run runtime service account read access:

```bash
# Enable Secret Manager API
gcloud services enable secretmanager.googleapis.com

# Create and populate the secret
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

# Grant the default Cloud Run service account access to read the secret
PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')

gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

## 🚀 3. Google Cloud Run Deployment Flow

### Prerequisites
1. Install the [Google Cloud SDK (`gcloud`)](https://cloud.google.com/sdk/docs/install).
2. Authenticate and select your project:
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```
3. Enable required Cloud APIs:
   ```bash
   gcloud services enable run.googleapis.com \
       cloudbuild.googleapis.com \
       firestore.googleapis.com \
       secretmanager.googleapis.com
   ```

### Deploy to Cloud Run
Build and deploy the application container to Cloud Run with Secret Manager environment variable binding:

```bash
gcloud run deploy personal-gemini-journal \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --port 3000
```

---

## 🏷️ 4. Required Campaign Labeling

Apply the mandatory verification resource label to register the Cloud Run service for automated challenge verification:

```bash
gcloud run services update personal-gemini-journal \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=us-central1
```

---

## 🧪 5. Functional Test Walkthrough Checklist

| Test ID | Objective | Expected Outcome |
| :--- | :--- | :--- |
| **TC-01** | Google Sign-In & Session Persistence | Authenticates user and opens isolated journal vault. |
| **TC-02** | Structured Template Insertion | Injects chosen template (Intentions, Gratitude, Stoic Audit) into canvas. |
| **TC-03** | Multi-Turn Cognitive Mirror Dialogue | Generates contextual, lens-tailored reflections via Gemini. |
| **TC-04** | Session Mood Synthesis & Takeaways | Extracts key takeaways, mood score, aura, and tomorrow's inquiry. |
| **TC-05** | Real-Time Firestore Persistence | Auto-saves sanitized data with zero undefined values. |
| **TC-06** | Procedural Audio Soundscapes | Plays client-side Web Audio (Alpha waves, Rain, 528Hz) smoothly. |
| **TC-07** | Weekly Cognitive Mind Digest | Synthesizes psychological trajectory across historical entries. |
| **TC-08** | Multi-Tier Model Fallback Ladder | Seamlessly recovers across fallback models on transient errors. |
