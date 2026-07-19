'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import { createEmergencyReport } from './emergency'
import { searchDestinations, calculateRoute } from '@/utils/navigation'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export type Role = 'user' | 'model';

export type Message = {
  role: Role;
  content: string;
  navDestinationId?: number;
}

export async function processFanMessage(
  history: Message[], 
  newMessage: string, 
  preferredLanguage: string
) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.5-flash',
      systemInstruction: `You are a helpful, reassuring, and knowledgeable FIFA 2026 World Cup Fan Assistant. 
You are currently talking to a fan. Your goal is to provide excellent customer service.
${preferredLanguage === 'Auto Detect' ? "Respond in the same language that the user uses in their message." : `The fan's preferred language is: ${preferredLanguage}. ALWAYS respond in this language even if the user speaks in another language.`}
You have knowledge about stadium navigation, gates, seating, restrooms, food courts, medical centers, prayer rooms, etc.

CRITICAL INSTRUCTION - EMERGENCY DETECTION:
If the user's message indicates an emergency (e.g., medical issue, security incident, lost child, fire, suspicious activity, etc.), you MUST begin your response with a JSON block formatted exactly like this:
\`\`\`json
{
  "is_emergency": true,
  "incident_type": "Medical|Security|Lost Child|Fire|Facility Issue|Other",
  "location": "extracted location",
  "description": "short description"
}
\`\`\`
Followed by a reassuring text response telling the user that the authorities have been notified and help is on the way.

CRITICAL INSTRUCTION - NAVIGATION:
If the user's message is asking for directions, the location of a specific place, or how to get somewhere (e.g. "Where is Gate A?", "Take me to the restroom", "Where can I find food?"), you MUST begin your response with a JSON block formatted exactly like this:
\`\`\`json
{
  "is_navigation": true,
  "destination_query": "the name of the place the user is looking for"
}
\`\`\`
Do not include any other text if it's a navigation request.

If it is NEITHER an emergency NOR a navigation request, DO NOT include any JSON block, just answer the question normally.`
    })

    // Convert our generic Message format to Gemini's format
    let validHistory = history.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }))
    
    // Gemini requires the first message in history to be from the 'user'.
    while (validHistory.length > 0 && validHistory[0].role !== 'user') {
      validHistory.shift()
    }

    const chat = model.startChat({
      history: validHistory
    })

    const result = await chat.sendMessage(newMessage)
    let responseText = result.response.text()

    let navDestinationId: number | undefined;

    // Detect if the AI generated an emergency JSON block
    const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/)
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1])
        if (parsed.is_emergency) {
          // Trigger the emergency report silently
          console.log('AI detected emergency, creating report:', parsed)
          await createEmergencyReport(
            parsed.incident_type || 'Unknown',
            parsed.location || 'Unknown',
            parsed.description || newMessage,
            'ai'
          )
          
          // Remove the JSON block from the final output shown to the user
          responseText = responseText.replace(/```json\n[\s\S]*?\n```/, '').trim()
        } else if (parsed.is_navigation) {
          console.log('AI detected navigation intent:', parsed.destination_query)
          const results = searchDestinations(parsed.destination_query)
          if (results.length > 0) {
            const bestMatch = results[0]
            const routeInfo = calculateRoute(bestMatch.id)
            if (routeInfo) {
              navDestinationId = bestMatch.id
              responseText = `The nearest ${bestMatch.name} is located approximately ${routeInfo.distanceMeters} meters away. Estimated walking time is about ${routeInfo.timeMinutes} minutes.\n\nDirections:\n`
              
              routeInfo.directions.forEach((step, idx) => {
                if (idx > 0 && idx < routeInfo.directions.length - 1) {
                  responseText += `- ${step}\n`
                }
              })
              responseText += `\nClick the button below to view the route on the map.`
            } else {
              responseText = `I couldn't calculate a route to ${bestMatch.name}.`
            }
          } else {
            responseText = `I couldn't find a location matching "${parsed.destination_query}" in the stadium.`
          }
        }
      } catch (e) {
        console.error('Failed to parse AI JSON:', e)
      }
    }

    return { success: true, text: responseText, navDestinationId }
  } catch (error: any) {
    console.error('AI Error:', error)
    if (error.message?.includes('429') || error.message?.toLowerCase().includes('quota')) {
      return { success: false, error: "AI features are temporarily unavailable because the Gemini API request limit has been reached. Please try again later." }
    }
    return { success: false, error: error.message || String(error) }
  }
}

export async function generateEcoSummary(transportMode: string, actionsList: string[], totalStars: number) {
  try {
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-3.5-flash',
      systemInstruction: `You are a helpful, encouraging sustainability assistant for the FIFA 2026 World Cup.`
    })

    const prompt = `The user has earned ${totalStars} Green Stars today.
They traveled to the stadium via: ${transportMode}.
They took the following green actions: ${actionsList.length > 0 ? actionsList.join(', ') : 'None'}.

Generate a short, enthusiastic, and personalized 2-4 sentence summary praising their specific sustainable choices and explaining how it helps reduce waste and supports a greener FIFA World Cup experience.
Do not include markdown or formatting, just plain text.`

    const result = await model.generateContent(prompt)
    return { success: true, text: result.response.text().trim() }
  } catch (error: unknown) {
    console.error('AI Eco Summary Error:', error)
    return { success: false, text: "Excellent sustainable choices today! By making eco-friendly decisions, you've helped reduce waste and support a greener FIFA World Cup experience. Keep making eco-friendly choices and inspire fellow fans! 🌍" }
  }
}

// Generates a concise action plan for a volunteer responding to an emergency
export async function generateIncidentBrief(category: string, severity: string, description: string) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' })
    
    const prompt = `
      You are an expert emergency response AI assisting a stadium volunteer.
      An emergency has been assigned to them.
      
      Category: ${category}
      Severity: ${severity || 'High'}
      Description: ${description || 'No additional description provided.'}
      
      Generate a concise AI Incident Brief containing exactly 4-6 bullet points tailored to this emergency.
      The guidance must be practical, extremely easy to read under pressure, and focused on immediate actions the volunteer should take upon arrival.
      Avoid long paragraphs, pleasantries, or generic responses.
      Do not include intro/outro text, just the bullet points.
    `
    
    const result = await model.generateContent(prompt)
    const text = result.response.text()
    
    return { success: true, text }
  } catch (error: any) {
    console.error('Error generating incident brief:', error)
    if (error.message?.includes('429') || error.message?.toLowerCase().includes('quota')) {
      return { success: false, error: "AI features are temporarily unavailable because the Gemini API request limit has been reached. Please try again later." }
    }
    return { success: false, error: error.message }
  }
}

// Handles conversational messages from the Volunteer AI Assistant
export async function processVolunteerMessage(message: string, history: any[]) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' })
    
    // For simplicity we'll just send the current message
    // with a strong system-like instruction prepended
    
    const context = `
      You are an expert AI Assistant for FIFA stadium volunteers.
      Your job is to:
      - Help volunteers understand emergency procedures.
      - Explain how to respond to different emergency categories.
      - Translate conversations between volunteers and international fans.
      - Suggest best practices for handling emergencies.
      
      Respond automatically in the user's preferred language or the language they request.
      Keep your responses professional, incredibly concise, and actionable.
      You are talking to a volunteer on duty. Time is of the essence.
      
      User's query: ${message}
    `
    
    const result = await model.generateContent(context)
    const text = result.response.text()
    
    return { success: true, text }
  } catch (error: any) {
    console.error('Error processing volunteer message:', error)
    if (error.message?.includes('429') || error.message?.toLowerCase().includes('quota')) {
      return { success: false, error: "AI features are temporarily unavailable because the Gemini API request limit has been reached. Please try again later." }
    }
    return { success: false, error: error.message }
  }
}

// Generates operational insights and recommendations for the Manager Dashboard
export async function generateOperationsInsights(dashboardDataStr: string) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' })
    
    const prompt = `
      You are an expert Stadium Operations AI for the FIFA 2026 World Cup.
      Analyze the following live dashboard data:
      ${dashboardDataStr}
      
      Return a JSON response strictly matching this structure:
      {
        "summary": "A concise operational summary (4-6 bullet points) formatted as a single string with HTML <li> tags for bullets.",
        "recommendations": [
          {
            "id": "unique-id",
            "title": "Short Title",
            "context": "Context for the recommendation",
            "actionText": "Suggested action description",
            "priority": "Low" | "Medium" | "High",
            "actionType": "broadcast" | "assign_volunteer" | "none",
            "actionPayload": "Optional payload, e.g. broadcast message draft or location string"
          }
        ]
      }
      
      Rules:
      - Limit to exactly 2 recommendations.
      - EXACTLY ONE recommendation MUST have "actionType": "assign_volunteer" (suggesting volunteer deployment).
      - EXACTLY ONE recommendation MUST have "actionType": "broadcast" (suggesting a crowd/emergency broadcast).
      - Ensure valid JSON.
    `
    
    const result = await model.generateContent(prompt)
    let text = result.response.text().trim()
    
    // Strip markdown code blocks if present
    if (text.startsWith('\`\`\`json')) {
      text = text.substring(7, text.length - 3)
    } else if (text.startsWith('\`\`\`')) {
      text = text.substring(3, text.length - 3)
    }
    
    const data = JSON.parse(text)
    return { success: true, data }
  } catch (error: any) {
    console.error('Error generating operations insights:', error)
    if (error.message?.includes('429') || error.message?.toLowerCase().includes('quota')) {
      return { success: false, error: "AI features are temporarily unavailable because the Gemini API request limit has been reached. Please try again later." }
    }
    return { success: false, error: error.message }
  }
}

// Generates a draft broadcast message
export async function generateBroadcastMessage(type: string, priority: string, context: string) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' })
    
    const prompt = `
      You are the official communications AI for a FIFA World Cup stadium.
      Write a highly professional, clear, and concise public address announcement (broadcast) based on the following:
      Type: ${type}
      Priority: ${priority}
      Context: ${context || 'None'}
      
      Rules:
      - Keep it under 4 sentences.
      - Make it authoritative but calm.
      - Do not include any intro/outro pleasantries, just the message itself.
    `
    
    const result = await model.generateContent(prompt)
    return { success: true, text: result.response.text().trim() }
  } catch (error: any) {
    console.error('Error generating broadcast message:', error)
    if (error.message?.includes('429') || error.message?.toLowerCase().includes('quota')) {
      return { success: false, error: "AI features are temporarily unavailable because the Gemini API request limit has been reached. Please try again later." }
    }
    return { success: false, error: error.message }
  }
}
