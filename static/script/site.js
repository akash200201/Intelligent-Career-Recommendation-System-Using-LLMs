// ==========================================
// 1. CHATBOT LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const API_URL = "http://127.0.0.1:5000/chat"; 
  const chatFab = document.getElementById("chatFab");
  const chatPanel = document.getElementById("chatPanel");
  const chatClose = document.getElementById("chatClose");
  const chatBody = document.getElementById("chatBody");
  const chatInput = document.getElementById("chatInput");
  const chatSend = document.getElementById("chatSend");
  const chatSugs = document.getElementById("chatSugs");

  if (chatFab && chatPanel) {
    // Toggle Chat Panel
    chatFab.addEventListener("click", () => {
      chatPanel.style.display =
        chatPanel.style.display === "flex" ? "none" : "flex";
    });

    if (chatClose) {
      chatClose.addEventListener("click", () => {
        chatPanel.style.display = "none";
      });
    }

    // Append Message
    function appendMessage(sender, text) {
      const msgDiv = document.createElement("div");
      msgDiv.classList.add("chat-msg", sender);
      msgDiv.innerHTML = `<p>${text}</p>`;
      chatBody.appendChild(msgDiv);
      chatBody.scrollTop = chatBody.scrollHeight;
    }

    // Send Message
    async function sendMessage(message) {
      if (!message.trim()) return;

      appendMessage("user", message);
      chatInput.value = "";
      chatInput.disabled = true;
      chatSend.disabled = true;

      appendMessage("bot", "⏳ Thinking...");

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            session_id: "frontend_user"
          }),
        });

        const data = await response.json();

        // remove "Thinking..." and add actual reply
        if (chatBody.lastChild) chatBody.lastChild.remove();
        appendMessage("bot", data.reply || "Sorry, I didn’t understand that.");
      } catch (error) {
        console.error("Error:", error);
        if (chatBody.lastChild) chatBody.lastChild.remove();
        appendMessage("bot", "⚠️ Error connecting to server.");
      } finally {
        chatInput.disabled = false;
        chatSend.disabled = false;
        chatInput.focus();
      }
    }

    if (chatSend) {
      chatSend.addEventListener("click", () => {
        sendMessage(chatInput.value);
      });
    }

    if (chatInput) {
      chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") sendMessage(chatInput.value);
      });
    }

    if (chatSugs) {
      chatSugs.querySelectorAll(".sug").forEach((btn) => {
        btn.addEventListener("click", () => {
          const text = btn.innerText;
          sendMessage(text);
        });
      });
    }

    // Initial Greeting
    appendMessage(
      "bot",
      "👋 Hi! I'm your CS India Guide. Ask me anything about degrees, exams, institutes, or roadmaps!"
    );
  }
});

// ==========================================
// 2. MOBILE NAVIGATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('mobileToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (toggleBtn && mobileNav) {
    const menuIcon = toggleBtn.querySelector('.icon-menu');
    const closeIcon = toggleBtn.querySelector('.icon-close');

    toggleBtn.addEventListener('click', () => {
      // 1. Toggle the visibility of the dropdown
      mobileNav.classList.toggle('is-open');

      // 2. Toggle the Icons (Menu vs X)
      if (menuIcon) menuIcon.classList.toggle('hidden');
      if (closeIcon) closeIcon.classList.toggle('hidden');
    });

    // Close menu when a link is clicked
    const mobileLinks = mobileNav.querySelectorAll('a');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        if (menuIcon) menuIcon.classList.remove('hidden');
        if (closeIcon) closeIcon.classList.add('hidden');
      });
    });
  }
});

// ==========================================
// 3. ROADMAP GENERATOR
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('roadmapForm');
  
  if(form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault(); 
  
      const btn = form.querySelector('button[type="submit"]');
      const originalBtnText = btn.innerText;
      
      // Loading State
      btn.innerText = "Consulting Industry Experts... 📊";
      btn.disabled = true;
      btn.style.opacity = "0.7";
  
      const formData = {
        name: document.getElementById('sName').value,
        institution: document.getElementById('sInst').value,
        degree: document.getElementById('sDegree').value,
        year: document.getElementById('sYear').value,
        interest: document.getElementById('sInterest').value,
        skills: document.getElementById('sSkills').value
      };
  
      try {
        const response = await fetch('/generate_roadmap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
  
        if (!response.ok) {
           throw new Error('Server Error');
        }
  
        const data = await response.json();
        
        // --- DYNAMICALLY BUILD THE UI ---
        const resultContainer = document.getElementById('resultState');
        
        // 1. Header Section
        let html = `
          <h3 class="highlight-text">Career Master Plan for ${formData.name}</h3>
          <p class="tag-line">Target: ${formData.interest} | Degree: ${formData.degree}</p>
        `;

        // 2. Market Analysis Section
        if(data.market_analysis) {
            html += `
            <div class="result-block">
                <h4>📈 Market Insights (2024-25)</h4>
                <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px;">
                    <p><strong>Trend:</strong> ${data.market_analysis.demand_trend || 'N/A'}</p>
                    <p><strong>Salary Range:</strong> ${data.market_analysis.salary_insight || 'N/A'}</p>
                    <p><strong>Top Roles:</strong> ${data.market_analysis.top_job_roles ? data.market_analysis.top_job_roles.join(', ') : 'N/A'}</p>
                    <p><strong>Key Recruiters:</strong> ${data.market_analysis.key_recruiters ? data.market_analysis.key_recruiters.join(', ') : 'N/A'}</p>
                </div>
            </div>`;
        }

        // 3. Skills Matrix
        if(data.skills_matrix) {
            html += `
            <div class="result-block">
                <h4>🛠️ Skills to Master</h4>
                <p style="font-size: 0.9rem; color: #aaa; margin-bottom: 0.5rem;">Must-Have Tech:</p>
                <ul>
                    ${data.skills_matrix.must_have_tech.map(s => `<li>${s}</li>`).join('')}
                </ul>
                <p style="font-size: 0.9rem; color: #aaa; margin-top: 0.8rem; margin-bottom: 0.5rem;">Soft Skills:</p>
                <ul>
                     ${data.skills_matrix.soft_skills.map(s => `<li>${s}</li>`).join('')}
                </ul>
            </div>`;
        }

        // 4. Learning Resources (With Links)
        if(data.learning_resources && data.learning_resources.length > 0) {
            html += `
            <div class="result-block">
                <h4>📚 Where to Learn (Curated Links)</h4>
                <div style="display: flex; flex-direction: column; gap: 0.8rem;">
                    ${data.learning_resources.map(res => `
                        <div style="background: rgba(255,255,255,0.05); padding: 0.8rem; border-radius: 6px; border-left: 3px solid #00d4ff;">
                            <div style="font-weight: bold; color: #fff;">${res.topic}</div>
                            <div style="font-size: 0.9rem; color: #ccc;">${res.resource_name} (${res.platform})</div>
                            <a href="${res.link}" target="_blank" style="font-size: 0.85rem; color: #00d4ff; text-decoration: none; margin-top: 4px; display: inline-block;">🔗 Open Resource &rarr;</a>
                        </div>
                    `).join('')}
                </div>
            </div>`;
        }

        // 5. Certifications & Projects
        html += `
        <div class="result-block">
            <h4>🏆 Recommended Certifications</h4>
            <ul>
                ${data.certifications ? data.certifications.map(c => `<li>${c}</li>`).join('') : '<li>No specific certifications listed</li>'}
            </ul>
        </div>
        <div class="result-block">
            <h4>🚀 Project Ideas for Portfolio</h4>
            <ul>
                ${data.project_ideas ? data.project_ideas.map(p => `<li>${p}</li>`).join('') : '<li>Build a portfolio website</li>'}
            </ul>
        </div>
        `;

        // 6. Action Plan
        html += `
        <div class="result-block" style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 1rem;">
            <h4>⚡ Immediate Action Plan</h4>
            <p>${data.action_plan}</p>
        </div>`;

        // INJECT HTML
        resultContainer.innerHTML = html;
  
        // Toggle Visibility
        document.getElementById('initialState').classList.add('hidden');
        resultContainer.classList.remove('hidden');
  
      } catch (error) {
        console.error("Error:", error);
        alert("Could not generate the complete guide. Please try again.");
      } finally {
        btn.innerText = originalBtnText;
        btn.disabled = false;
        btn.style.opacity = "1";
      }
    });
  }
});

// ==========================================
// 4. PARTICLE BACKGROUND (FIXED FOR VISIBILITY)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. SAFETY CHECK: Auto-create canvas if missing
  let canvas = document.getElementById('fx');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'fx';
    // Append to END of body so it sits on top of existing backgrounds
    document.body.appendChild(canvas);
  }
  
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    // 2. Force CSS Styles (Ensures full-screen background)
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    // Changed z-index from -1 to 0 to sit ABOVE body background but BELOW content
    canvas.style.zIndex = '0'; 
    canvas.style.pointerEvents = 'none'; // Allow clicking through

    // 3. Set Canvas Size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 4. Initialize Particles
    const particles = [];
    const particleCount = 80;
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
      });
    }

    // 5. Animation Loop
    const animateParticles = () => {
      // Use clearRect to ensure transparency (allows CSS gradients to show)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, i) => {
        // Update
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Wrap
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        // Draw Particle
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(6, 182, 212, 0.7)'; // Bright Cyan
        ctx.fill();

        // Draw Connections
        for (let j = i + 1; j < particles.length; j++) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${0.2 * (1 - distance / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      requestAnimationFrame(animateParticles);
    };

    animateParticles();
  }
});