import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Sparkles, History, Activity, BrainCircuit, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  history: { timestamp: number; score: number }[];
}

export const Dashboard: React.FC<DashboardProps> = ({ history }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeWithAI = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const avgScore = history.length > 0 
        ? history.reduce((acc, h) => acc + h.score, 0) / history.length 
        : 0;
      
      const prompt = `
        As an ergonomics expert, analyze this user's posture data:
        - Average Posture Score: ${avgScore.toFixed(1)}%
        - Total Samples: ${history.length}
        
        Provide a concise (3-4 bullet points) analysis and 2 specific stretches they should do. 
        Keep it encouraging and professional.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAnalysis(response.text || "Could not generate analysis.");
    } catch (error) {
      console.error("AI Analysis error:", error);
      setAnalysis("Failed to connect to AI coach. Please try again later.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="md:col-span-2 border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="border-b bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Live Analytics
              </CardTitle>
              <CardDescription>Real-time posture trend analysis</CardDescription>
            </div>
            <Badge variant="outline" className="font-mono">
              {history.length} Samples
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="h-48 flex items-end gap-1">
            {history.slice(-50).map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h.score}%` }}
                className={`flex-1 rounded-t-sm ${
                  h.score > 80 ? 'bg-green-400' : h.score > 50 ? 'bg-amber-400' : 'bg-destructive/60'
                }`}
              />
            ))}
            {history.length === 0 && (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm italic">
                No data collected yet. Start the coach to see trends.
              </div>
            )}
          </div>
          <div className="mt-4 flex justify-between text-[10px] text-slate-400 font-medium uppercase tracking-widest">
            <span>Past 5 Minutes</span>
            <span>Now</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm bg-primary/5 border-primary/10">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-primary" />
            AI Coach
          </CardTitle>
          <CardDescription>Personalized ergonomic insights</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {analysis ? (
            <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {analysis}
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-4 w-full text-xs text-primary"
                onClick={() => setAnalysis(null)}
              >
                Clear Analysis
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Sparkles className="w-10 h-10 text-primary/40 mb-4" />
              <p className="text-xs text-slate-500 mb-6">
                Get a deep dive into your posture patterns and custom stretch recommendations.
              </p>
              <Button 
                onClick={analyzeWithAI} 
                disabled={isAnalyzing || history.length < 10}
                className="w-full rounded-xl shadow-md shadow-primary/10"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Analyze My Posture'
                )}
              </Button>
              {history.length < 10 && (
                <p className="text-[10px] text-slate-400 mt-2 italic">
                  Need at least 10 data points to analyze
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
