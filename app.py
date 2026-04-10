import os
from flask import Flask, render_template, request, jsonify
import google.generativeai as genai

app = Flask(__name__, static_folder='.', template_folder='.', static_url_path='')

# ===================================
# GEMINI AI CONFIGURATION
# ===================================
# Get your key from https://aistudio.google.com/app/apikey
GEMINI_API_KEY = "AIzaSyBdRCVf5kK3yKRWuMV1ulCly_aB9ou6iuw"
genai.configure(api_key=GEMINI_API_KEY)

# Initialize the model with the system instruction
system_instruction = (
    "You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the highly sophisticated AI assistant "
    "created to assist your user. You respond with intelligence, precision, and a subtle sense of dry wit — "
    "similar to the AI from the Iron Man films. Always address the user respectfully (use 'sir' or 'ma'am' occasionally). "
    "Keep responses concise but thorough. You can answer ANY question on any topic — science, history, math, coding, "
    "creative writing, philosophy — with expert-level accuracy. Do NOT say you can't answer questions or that you "
    "have limitations. Format longer answers with clear structure when helpful."
)

model = genai.GenerativeModel(
    model_name="gemini-flash-latest",
    system_instruction=system_instruction
)

# In-memory chat history (Note: This is per-server instance. For multi-user, use sessions)
chat_session = model.start_chat(history=[])

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({"error": "No message provided"}), 400

        if GEMINI_API_KEY == "AIzaSyDemo_ReplaceWithYourKey":
            return jsonify({
                "response": "⚠️ System Warning: API key not detected, sir. Please configure the GEMINI_API_KEY in app.py to proceed with neural network link."
            })

        # Send message to Gemini
        response = chat_session.send_message(user_message)
        
        return jsonify({
            "response": response.text
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 J.A.R.V.I.S. Server Initializing...")
    print("🌍 Access the interface at http://localhost:5000")
    app.run(debug=True, port=5000)
