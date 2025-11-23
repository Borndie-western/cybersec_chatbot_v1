import React, { useState, useEffect } from 'react';
import {
  Send,
  Shield,
  BarChart3,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  Database,
  TrendingUp,
  Users,
  RefreshCw,
} from 'lucide-react';

type Message = {
  id: number;
  type: 'user' | 'bot';
  content: string;
  sources?: string[];
  topic?: string;
  confidence?: number;
  responseTime?: number;
  timestamp: string;
};

type Metrics = {
  totalQueries: number;
  avgResponseTime: number;
  avgConfidence: number;
  accuracy: number;
  satisfaction: number;
  topTopics: { name: string; count: number }[];
};

type BackendHealth = {
  api: string;
  rag_system?: {
    status?: string;
    document_count?: number;
    collection_name?: string;
    embedding_model?: string;
  };
  slack_connected?: boolean;
  timestamp?: string;
};

const CyberSecurityChatbot = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard'>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [metrics, setMetrics] = useState<Metrics>({
    totalQueries: 0,
    avgResponseTime: 0,
    avgConfidence: 0,
    accuracy: 90.2,
    satisfaction: 4.5,
    topTopics: [],
  });
  const [topics, setTopics] = useState<string[]>([]);
  const [backendHealth, setBackendHealth] = useState<BackendHealth | null>(null);
  
  // Backend API URL - change this to your deployed backend
  const API_URL = 'http://localhost:8000';

  // Load metrics and topics on component mount
  useEffect(() => {
    fetchMetrics();
    fetchTopics();
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_URL}/health`);
      const data = await response.json();
      setBackendHealth(data);
    } catch (error) {
      console.error('Backend health check failed:', error);
      setBackendHealth({ api: 'offline' });
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${API_URL}/api/metrics`);
      const data = await response.json();
      setMetrics({
        totalQueries: data.total_queries,
        avgResponseTime: data.avg_response_time,
        avgConfidence: data.avg_confidence,
        accuracy: data.accuracy,
        satisfaction: data.satisfaction,
        topTopics: data.top_topics || [],
      });
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  const fetchTopics = async () => {
    try {
      const response = await fetch(`${API_URL}/api/topics`);
      const data = await response.json();
      setTopics(data.topics);
    } catch (error) {
      console.error('Failed to fetch topics:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Call real backend API
      const response = await fetch(`${API_URL}/api/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: inputValue,
          user_id: 'web_user'
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: Date.now() + 1,
        type: 'bot',
        content: data.answer,
        sources: data.sources,
        topic: data.topic,
        confidence: data.confidence,
        responseTime: data.response_time,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, botMessage]);
      
      // Refresh metrics
      fetchMetrics();
      
    } catch (error) {
      console.error('Error querying chatbot:', error);
      
      const errorMessage: Message = {
        id: Date.now() + 1,
        type: 'bot',
        content: 'Sorry, I encountered an error. Please make sure the backend server is running at ' + API_URL,
        sources: [],
        topic: 'Error',
        confidence: 0,
        responseTime: 0,
        timestamp: new Date().toLocaleTimeString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const exampleQuestions = [
    "How do I spot a phishing email?",
    "What makes a strong password?",
    "How can I protect against ransomware?",
    "What is multi-factor authentication?",
    "When must I report a data breach?"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-400" />
              <div>
                <h1 className="text-2xl font-bold text-white">CyberSec Awareness Bot</h1>
                <p className="text-sm text-slate-400">Connected to Real RAG Backend</p>
              </div>
            </div>
            <div className="flex gap-4 text-sm">
              {backendHealth && (
                <div className={`flex items-center gap-2 ${
                  backendHealth.api === 'healthy' ? 'text-green-400' : 'text-red-400'
                }`}>
                  {backendHealth.api === 'healthy' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  <span>{backendHealth.api === 'healthy' ? 'Backend Online' : 'Backend Offline'}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-blue-400">
                <Database className="w-4 h-4" />
                <span>Chroma Vector DB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-800/30 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('chat')}
              className={`px-6 py-3 font-medium transition-all ${
                activeTab === 'chat'
                  ? 'text-white border-b-2 border-blue-400 bg-slate-800/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4 inline mr-2" />
              Chat Interface
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-3 font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'text-white border-b-2 border-blue-400 bg-slate-800/50'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4 inline mr-2" />
              Admin Dashboard
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'chat' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Chat Area */}
            <div className="lg:col-span-2">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 shadow-xl">
                {/* Disclaimer Banner */}
                <div className="bg-amber-500/10 border-b border-amber-500/30 p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-200">
                      <strong>Disclaimer:</strong> This content is for educational cybersecurity awareness only. 
                      This is educational information based on UK cybersecurity best practice and not formal advice. 
                      For active incidents, contact IT@abetech.co.uk
                    </div>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="h-[500px] overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <Shield className="w-16 h-16 mx-auto mb-4 text-slate-600" />
                      <h3 className="text-xl font-semibold mb-2 text-white">Welcome to CyberSec Awareness Bot</h3>
                      <p className="mb-4">Ask me anything about cybersecurity best practices</p>
                      <div className="text-sm text-slate-500">
                        Knowledge Base: NCSC | NIST | ICO | ENISA | CISA
                      </div>
                      {backendHealth?.api !== 'healthy' && (
                        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300">
                          Backend server is offline. Please start the FastAPI server at {API_URL}
                        </div>
                      )}
                    </div>
                  ) : (
                    messages.map(msg => (
                      <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-4 ${
                          msg.type === 'user'
                            ? 'bg-blue-600 text-white'
                            : msg.topic === 'Error' 
                            ? 'bg-red-900/50 text-red-100 border border-red-700'
                            : 'bg-slate-700 text-slate-100'
                        }`}>
                          <div className="mb-1">{msg.content}</div>
                          
                          {msg.type === 'bot' && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-slate-600">
                              <div className="text-xs text-slate-400 mb-1">Sources:</div>
                              {msg.sources.map((source, idx) => (
                                <div key={idx} className="text-xs text-blue-300">{source}</div>
                              ))}
                              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                                <span>Topic: {msg.topic}</span>
                                <span>|</span>
                                <span>Confidence: {((msg.confidence ?? 0) * 100).toFixed(0)}%</span>
                                <span>|</span>
                                <span>{msg.responseTime !== undefined ? msg.responseTime.toFixed(2) : '0.00'}s</span>
                              </div>
                            </div>
                          )}
                          
                          <div className="text-xs text-slate-400 mt-2">{msg.timestamp}</div>
                        </div>
                      </div>
                    ))
                  )}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-slate-700 rounded-lg p-4 text-slate-300">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="border-t border-slate-700 p-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ask about phishing, passwords, ransomware..."
                      className="flex-1 bg-slate-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      disabled={backendHealth?.api !== 'healthy'}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={backendHealth?.api !== 'healthy'}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      Send
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Example Questions */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-4">
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Example Questions
                </h3>
                <div className="space-y-2">
                  {exampleQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInputValue(q)}
                      className="w-full text-left text-sm text-slate-300 hover:text-white hover:bg-slate-700 p-2 rounded transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-white">Session Stats</h3>
                  <button onClick={fetchMetrics} className="text-blue-400 hover:text-blue-300">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Queries</span>
                    <span className="text-white font-semibold">{metrics.totalQueries}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Avg Response Time</span>
                    <span className="text-white font-semibold">{metrics.avgResponseTime.toFixed(2)}s</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Avg Confidence</span>
                    <span className="text-green-400 font-semibold">{metrics.avgConfidence.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* Topics Coverage */}
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-4">
                <h3 className="font-semibold text-white mb-3">Knowledge Base Topics</h3>
                <div className="flex flex-wrap gap-1">
                  {topics.map((topic, idx) => (
                    <span key={idx} className="text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Dashboard View */
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-slate-400 text-sm">Total Queries</h3>
                  <Users className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-3xl font-bold text-white">{metrics.totalQueries}</div>
                <div className="text-xs text-slate-500 mt-1">Real-time from backend</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-slate-400 text-sm">Accuracy Rate</h3>
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div className="text-3xl font-bold text-white">{metrics.accuracy}%</div>
                <div className="text-xs text-green-400 mt-1">Target: 90%</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-slate-400 text-sm">Avg Response Time</h3>
                  <Clock className="w-5 h-5 text-yellow-400" />
                </div>
                <div className="text-3xl font-bold text-white">{metrics.avgResponseTime.toFixed(2)}s</div>
                <div className="text-xs text-green-400 mt-1">Target: &lt;3s</div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-slate-400 text-sm">User Satisfaction</h3>
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-3xl font-bold text-white">{metrics.satisfaction}/5</div>
                <div className="text-xs text-green-400 mt-1">Excellent</div>
              </div>
            </div>

            {/* Top Topics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Most Queried Topics (Live Data)</h3>
                <div className="space-y-3">
                  {metrics.topTopics.length > 0 ? (
                    metrics.topTopics.map((topic, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">{topic.name}</span>
                          <span className="text-white font-semibold">{topic.count}</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div
                            className="bg-blue-500 rounded-full h-2"
                            style={{
                              width: `${metrics.totalQueries ? (topic.count / metrics.totalQueries) * 100 : 0}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 text-center py-8">No queries yet - start chatting!</div>
                  )}
                </div>
              </div>

              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">System Health</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">FastAPI Backend</span>
                    <span className={`flex items-center gap-2 ${
                      backendHealth?.api === 'healthy' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {backendHealth?.api === 'healthy' ? (
                        <><CheckCircle className="w-4 h-4" /> Online</>
                      ) : (
                        <><AlertCircle className="w-4 h-4" /> Offline</>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">RAG System</span>
                    <span className={`flex items-center gap-2 ${
                      backendHealth?.rag_system?.status === 'healthy' ? 'text-green-400' : 'text-yellow-400'
                    }`}>
                      <CheckCircle className="w-4 h-4" />
                      {backendHealth?.rag_system?.status || 'Unknown'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Vector DB (Chroma)</span>
                    <span className="flex items-center gap-2 text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      {backendHealth?.rag_system?.document_count || 0} docs
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">Slack Integration</span>
                    <span className={`flex items-center gap-2 ${
                      backendHealth?.slack_connected ? 'text-green-400' : 'text-slate-500'
                    }`}>
                      {backendHealth?.slack_connected ? (
                        <><CheckCircle className="w-4 h-4" /> Connected</>
                      ) : (
                        <>Not configured</>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy & Compliance */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg border border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Privacy & Compliance Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-sm font-medium text-white">GDPR Compliant</div>
                    <div className="text-xs text-slate-400">Minimal logging enabled</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-sm font-medium text-white">No PII Storage</div>
                    <div className="text-xs text-slate-400">Intent-only logging</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <div>
                    <div className="text-sm font-medium text-white">Data Retention</div>
                    <div className="text-xs text-slate-400">90-day auto-purge</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CyberSecurityChatbot;
