import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertCircle, Loader2 } from 'lucide-react';

import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isloading, setIsLoading]= useState(false);
  const [sessionId, setSessionId] = useState('');
  const [error, setError] = useState("");
  // clé d'api a ne pas mettre la mais c'est pour gagner du temps
  const apiToken = "sk_daij_QBTMqlVQ34SmPN1OxWPl4NqHqVtYTTe69W87MYeBFn9f2kzbz2DakTkgmNgu"

  // créer une session
  useEffect(() => {
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  }, []);

  // fonction d'envoye de message
  const sendMessage = async () => {
    //si le message est null ou que c'est en train de charger ne rien return
    if(!inputMessage.trim() || isloading) return

    //message de l'utilisateur
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };
    // 
    setMessages(prev => [...prev, userMessage]);
    // setInputMessage('');
    setIsLoading(true);
    setError('');

    // console.log(apiToken);
 
     try {
      const response = await fetch('/api/llm/test-technique/prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiToken}`
        },
        body: JSON.stringify({
          prompt: inputMessage,
          
          stream: true,
          rag: false
        })
      });

      // console.log('Headers de la réponse:', Object.fromEntries(response.headers.entries()));
      // const responseText = await response.text();
      // console.log('Réponse brute du serveur:', responseText);
      // console.log('Longueur de la réponse:', responseText.length);

      // si j'ai une erreur afficher un message d'erreur et son statut afin de situer le problem
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }

    const data = await response.json();
    console.log(data)
     if (data.success) {
        const botMessage = {
          id: Date.now() + 1,
          type: 'bot',
          content: data.full_message,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error('Réponse invalide du serveur');
      }
    } catch (err) {
      setError(`Erreur: ${err.message}`);
      // Add error message to chat
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: `Impossible d'envoyer le message: ${err.message}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setInputMessage('');

    }
  };
  

  return (
    <>
      <div className="container">
        <h1 className="text-center">Chatbot</h1>
        <section className="message border m-3">
          {messages.length === 0 ? (
            <div className="text-center">
              <p>Commencez une conversation avec l'IA</p>
            </div>
          ) : (
            messages.map((message) => 
              <div className={`flex`} key="{message.id}">
                <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {message.type === 'user' ? (
                      <User className="w-4 h-4 text-dark" />
                    ) : message.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-red" />
                    ) : (
                      <Bot className="w-4 h-4 text-dark" />
                    )}
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
            )
          )}
        </section>
        <section className="envoye border m-2">
          <div className="form-group mb-3">
            <textarea 
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            disabled={isloading}
            />
            <button onClick={sendMessage}
            disabled={!inputMessage.trim() || isloading }
            >envoyer</button>
          </div>
        </section>
      </div>
    </>
  )
}

export default App
