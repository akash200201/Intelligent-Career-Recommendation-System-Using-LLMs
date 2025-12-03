from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import json 
from langchain_groq import ChatGroq
from langchain_core.chat_history import InMemoryChatMessageHistory
from langchain_core.runnables import RunnableWithMessageHistory
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_community.tools import DuckDuckGoSearchRun

load_dotenv()

app = Flask(__name__)
CORS(app)

search = DuckDuckGoSearchRun()

# Initialize the Groq LLM
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.7
)

# Store chat history per session
store = {}

def get_session_history(session_id: str) -> InMemoryChatMessageHistory:
    """Create or fetch history for a session"""
    if session_id not in store:
        store[session_id] = InMemoryChatMessageHistory()
        store[session_id].add_message(SystemMessage(
            content=(
                "You are CS India Guide — an expert on Computer Science education in India. "
                "Answer clearly, concisely, and in under 4 sentences. "
                "Avoid unnecessary details — stay focused and factual."
            )
        ))
    return store[session_id]


# Wrap LLM with memory handling
chat_runnable = RunnableWithMessageHistory(
    llm,
    get_session_history=get_session_history,
)

@app.route("/")
def home():
    return render_template("index.html")

@app.route('/degrees')
def degrees():
    return render_template('degrees.html')

@app.route('/curriculum')
def curriculum():
    return render_template('curriculum.html')

@app.route('/exams')
def exams():
    return render_template('exams.html')

@app.route('/institutes')
def institutes():
    return render_template('institutes.html')

@app.route('/roadmap')
def roadmap():
    return render_template('roadmap.html')

@app.route('/resources')
def resources():
    return render_template('resources.html')


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "")
    session_id = data.get("session_id", "default")

    if not user_message:
        return jsonify({"error": "Message cannot be empty"}), 400

    try:
        # Create LangChain message object
        messages = [HumanMessage(content=user_message)]

        # Use the RunnableWithMessageHistory correctly for v1.0.5
        result = chat_runnable.invoke(
            messages,
            config={"configurable": {"session_id": session_id}}
        )

        return jsonify({"reply": result.content})

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e)}), 500



@app.route('/generate_roadmap', methods=['POST'])
def generate_roadmap():
    data = request.get_json()
    
    # Extract data
    name = data.get('name')
    institution = data.get('institution')
    degree = data.get('degree')
    year = data.get('year')
    interest = data.get('interest')
    skills = data.get('skills', 'None')

    # 1. LIVE SEARCH STEP: Fetch real-time context
    print(f"Searching for trends in {interest}...")
    try:
        # We perform 2 targeted searches to get better context
        query_trends = f"latest job market trends demand for {interest} freshers India 2025"
        query_salary = f"average salary {interest} fresher {degree} graduate India 2025"
        
        # Run searches (catch errors to prevent crash if search fails)
        search_context_1 = search.run(query_trends)
        search_context_2 = search.run(query_salary)
        
        combined_search_data = f"Trend Data: {search_context_1}\nSalary Data: {search_context_2}"
    except Exception as e:
        print(f"Search failed: {e}")
        combined_search_data = "Could not fetch live data. Use internal knowledge."

    # 2. PROMPT CONSTRUCTION (Injecting the search data)
    prompt_content = f"""
    You are a Senior Tech Career Coach and Industry Analyst for the Indian Market.
    
    Profile:
    - Name: {name}
    - Degree: {degree} ({year} Year) at {institution}
    - Interest: {interest}
    - Skills: {skills}

    REAL-TIME MARKET CONTEXT (Use this to be accurate):
    {combined_search_data}

    Task: Generate a "Complete Career Master Plan" in strict JSON format.
    
    The JSON must have exactly this structure:
    {{
        "market_analysis": {{
            "demand_trend": "High/Growing/Stable (Based on search data)", 
            "top_job_roles": ["Role 1", "Role 2", "Role 3"],
            "salary_insight": "Specific salary range from search data (e.g. 4-6 LPA)",
            "key_recruiters": ["Company A", "Company B"]
        }},
        "skills_matrix": {{
            "must_have_tech": ["Skill 1", "Skill 2", "Skill 3"],
            "soft_skills": ["Skill 1", "Skill 2"]
        }},
        "learning_resources": [
            {{
                "topic": "Topic Name",
                "resource_name": "Specific Course/Doc Name",
                "platform": "Coursera/Udemy/YouTube/Official Docs",
                "link": "URL to the resource"
            }}
        ],
        "certifications": ["Cert 1", "Cert 2"],
        "project_ideas": ["Project 1 (Beginner)", "Project 2 (Advanced)"],
        "action_plan": "Immediate 3-step plan for the next month."
    }}

    Provide real, existing links for resources where possible. Focus on quality over quantity.
    """

    try:
        messages = [
            SystemMessage(content="You are a JSON-only API. Return valid JSON. Do not use Markdown."),
            HumanMessage(content=prompt_content)
        ]
        
        response = llm.invoke(messages)
        content = response.content
        
        # Robust JSON Extraction
        start_index = content.find('{')
        end_index = content.rfind('}')
        
        if start_index != -1 and end_index != -1:
            json_str = content[start_index : end_index + 1]
            roadmap_data = json.loads(json_str)
            return jsonify(roadmap_data)
        else:
            raise ValueError("LLM returned malformed JSON")

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({"error": "Failed to generate detailed roadmap. Please try again."}), 500



if __name__ == "__main__":
    app.run(debug=True)
