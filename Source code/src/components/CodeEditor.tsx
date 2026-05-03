import { CODING_QUESTIONS, LANGUAGES, LANGUAGE_CONFIG } from "@/constants";
import { useUserRole } from "@/hooks/useUserRole";
import { api } from "../../convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./ui/resizable";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import {
  AlertCircleIcon,
  BookIcon,
  LightbulbIcon,
  PlayIcon,
  Loader2Icon,
  TerminalIcon,
  CheckCircleIcon,
  XCircleIcon,
  X,
} from "lucide-react";
import Editor from "@monaco-editor/react";
import toast from "react-hot-toast";
import { ExecutionResult } from "@/types/judge0";

const SYNC_DEBOUNCE_MS = 400;

type CodeEditorProps = {
  streamCallId?: string;
};

function CodeEditor({ streamCallId }: CodeEditorProps) {
  const { isInterviewer, isCandidate } = useUserRole();
  const [selectedQuestion, setSelectedQuestion] = useState(CODING_QUESTIONS[0]);
  const [language, setLanguage] = useState<"javascript" | "python" | "java">(LANGUAGES[0].id);
  const [code, setCode] = useState(selectedQuestion.starterCode[language]);
  const [output, setOutput] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [hintsLoading, setHintsLoading] = useState(false);

  const remoteState = useQuery(
    api.meetingEditor.getEditorState,
    streamCallId ? { streamCallId } : "skip"
  );
  const hintData = useQuery(
    api.interviewerHints.getHintsForInterviewer,
    streamCallId && isInterviewer ? { streamCallId } : "skip"
  );
  const patchEditorState = useMutation(api.meetingEditor.patchEditorState);
  const setLastExecution = useMutation(api.meetingEditor.setLastExecution);

  const hasAppliedRemoteCandidateState = useRef(false);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!streamCallId || isInterviewer) return;
    if (remoteState === undefined) return;
    if (hasAppliedRemoteCandidateState.current) return;
    hasAppliedRemoteCandidateState.current = true;
    if (remoteState) {
      setCode(remoteState.code);
      setLanguage(remoteState.language);
      const q = CODING_QUESTIONS.find((x) => x.id === remoteState.questionId);
      if (q) setSelectedQuestion(q);
    }
  }, [streamCallId, remoteState, isInterviewer]);

  useEffect(() => {
    if (!streamCallId || !isInterviewer) return;
    if (remoteState === undefined) return;
    if (remoteState) {
      setCode(remoteState.code);
      setLanguage(remoteState.language);
      const q = CODING_QUESTIONS.find((x) => x.id === remoteState.questionId);
      if (q) setSelectedQuestion(q);
    } else {
      setCode("// Waiting for candidate to type…");
    }
  }, [streamCallId, isInterviewer, remoteState]);

  const schedulePushToConvex = useCallback(() => {
    if (!streamCallId || !isCandidate) return;
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      void patchEditorState({
        streamCallId,
        code,
        language,
        questionId: selectedQuestion.id,
      });
    }, SYNC_DEBOUNCE_MS);
  }, [streamCallId, isCandidate, patchEditorState, code, language, selectedQuestion.id]);

  useEffect(() => {
    schedulePushToConvex();
  }, [schedulePushToConvex]);

  const handleQuestionChange = (questionId: string) => {
    if (streamCallId && isInterviewer) return;
    const question = CODING_QUESTIONS.find((q) => q.id === questionId);
    if (!question) return;
    setSelectedQuestion(question);
    setCode(question.starterCode[language]);
  };

  const handleLanguageChange = (newLanguage: "javascript" | "python" | "java") => {
    if (streamCallId && isInterviewer) return;
    setLanguage(newLanguage);
    setCode(selectedQuestion.starterCode[newLanguage]);
  };

  const editorReadOnly = Boolean(streamCallId && isInterviewer);
  const selectDisabled = Boolean(streamCallId && isInterviewer);

  const runCode = async () => {
    if (isInterviewer) return;

    setIsRunning(true);
    setOutput(null);

    try {
      const languageId = LANGUAGE_CONFIG[language].judge0Id;

      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          languageId,
          stdin: "",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || "Failed to execute code");
        return;
      }

      setOutput(result);

      if (streamCallId) {
        void setLastExecution({
          streamCallId,
          lastExecutionJson: JSON.stringify(result),
          code,
          language,
          questionId: selectedQuestion.id,
        });
      }
    } catch (error) {
      toast.error("Failed to connect to code execution service");
      console.error("Execution error:", error);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusColor = (statusId: number) => {
    if (statusId === 3) return "text-emerald-400";
    if (statusId <= 2) return "text-amber-400";
    return "text-red-400";
  };

  const fetchInterviewerHints = useCallback(async () => {
    if (!streamCallId || !isInterviewer) return;
    setHintsLoading(true);
    try {
      let executionResult: unknown = null;
      if (remoteState?.lastExecutionJson) {
        try {
          executionResult = JSON.parse(remoteState.lastExecutionJson);
        } catch {
          executionResult = null;
        }
      }
      const res = await fetch("/api/interviewer-hints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          streamCallId,
          code,
          questionTitle: selectedQuestion.title,
          language,
          executionResult,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(err.error || "Could not load suggestions");
      }
    } catch {
      toast.error("Could not load suggestions");
    } finally {
      setHintsLoading(false);
    }
  }, [
    streamCallId,
    isInterviewer,
    remoteState?.lastExecutionJson,
    code,
    selectedQuestion.title,
    language,
  ]);

  return (
    <ResizablePanelGroup direction="vertical" className="h-full min-h-0">
      <ResizablePanel className="min-h-0">
        <ScrollArea className="h-full">
          <div className="p-6">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-semibold tracking-tight">
                      {selectedQuestion.title}
                    </h2>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Choose your language and solve the problem
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Select
                    value={selectedQuestion.id}
                    onValueChange={handleQuestionChange}
                    disabled={selectDisabled}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select question" />
                    </SelectTrigger>
                    <SelectContent>
                      {CODING_QUESTIONS.map((q) => (
                        <SelectItem key={q.id} value={q.id}>
                          {q.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={language}
                    onValueChange={handleLanguageChange}
                    disabled={selectDisabled}
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue>
                        <div className="flex items-center gap-2">
                          <img
                            src={`/${language}.png`}
                            alt={language}
                            className="w-5 h-5 object-contain"
                          />
                          {LANGUAGES.find((l) => l.id === language)?.name}
                        </div>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          <div className="flex items-center gap-2">
                            <img
                              src={`/${lang.id}.png`}
                              alt={lang.name}
                              className="w-5 h-5 object-contain"
                            />
                            {lang.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                  <BookIcon className="h-5 w-5 text-primary/80" />
                  <CardTitle>Problem Description</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-line">{selectedQuestion.description}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center gap-2">
                    <LightbulbIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  <CardTitle>Examples</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-full w-full rounded-md border">
                    <div className="p-4 space-y-4">
                      {selectedQuestion.examples.map((example, index) => (
                        <div key={index} className="space-y-2">
                          <p className="font-medium text-sm">Example {index + 1}:</p>
                          <ScrollArea className="h-full w-full rounded-md">
                            <pre className="bg-muted/50 p-3 rounded-lg text-sm font-mono">
                              <div>Input: {example.input}</div>
                              <div>Output: {example.output}</div>
                              {example.explanation && (
                                <div className="pt-2 text-muted-foreground">
                                  Explanation: {example.explanation}
                                </div>
                              )}
                            </pre>
                            <ScrollBar orientation="horizontal" />
                          </ScrollArea>
                        </div>
                      ))}
                    </div>
                    <ScrollBar />
                  </ScrollArea>
                </CardContent>
              </Card>

              {selectedQuestion.constraints && (
                <Card>
                  <CardHeader className="flex flex-row items-center gap-2">
                    <AlertCircleIcon className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                    <CardTitle>Constraints</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc list-inside space-y-1.5 text-sm marker:text-muted-foreground">
                      {selectedQuestion.constraints.map((constraint, index) => (
                        <li key={index} className="text-muted-foreground">
                          {constraint}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
          <ScrollBar />
        </ScrollArea>
      </ResizablePanel>

      <ResizableHandle withHandle />

      <ResizablePanel defaultSize={60} maxSize={100} className="min-h-0">
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-zinc-800 relative">
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <TerminalIcon className="h-4 w-4" />
              <span>Code Editor{editorReadOnly ? " (read-only)" : ""}</span>
            </div>
            {streamCallId && isInterviewer ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="gap-2 shrink-0"
                onClick={() => {
                  setHintsOpen((o) => {
                    const next = !o;
                    if (next) void fetchInterviewerHints();
                    return next;
                  });
                }}
              >
                <LightbulbIcon className="h-4 w-4" />
                Suggestions
              </Button>
            ) : (
              <Button onClick={runCode} disabled={isRunning} size="sm" className="gap-2">
                {isRunning ? (
                  <>
                    <Loader2Icon className="h-4 w-4 animate-spin" />
                    Running...
                  </>
                ) : (
                  <>
                    <PlayIcon className="h-4 w-4" />
                    Run Code
                  </>
                )}
              </Button>
            )}
            {streamCallId && isInterviewer && hintsOpen && (
              <div className="absolute right-4 top-full z-50 mt-1 w-[min(calc(100vw-2rem),22rem)] rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 shadow-lg p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <p className="text-sm font-semibold">Interviewer suggestions</p>
                    <p className="text-xs text-zinc-400">
                      Generated from the candidate&apos;s current code and question. Judge0 output is included if
                      they have run code.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-xs"
                      disabled={hintsLoading}
                      onClick={() => void fetchInterviewerHints()}
                    >
                      Refresh
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => setHintsOpen(false)}
                      aria-label="Close suggestions"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {hintsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                    <Loader2Icon className="h-4 w-4 animate-spin" />
                    Generating suggestions…
                  </div>
                ) : !hintData?.hints?.length ? (
                  <p className="text-sm text-muted-foreground">
                    No suggestions loaded. Open this panel again or tap Refresh after the candidate has written
                    code.
                  </p>
                ) : (
                  <>
                    {hintData?.isMock && (
                      <p className="text-xs text-zinc-400 mb-2 font-medium border border-zinc-600 rounded-md px-2 py-1.5 bg-zinc-800/80">
                        Fallback tips (Gemini unavailable)
                      </p>
                    )}
                    <ul className="list-disc list-inside space-y-1.5 text-sm leading-relaxed">
                      {hintData.hints.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <div className={output ? "h-[60%]" : "h-full"}>
              <Editor
                height="100%"
                defaultLanguage={language}
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value || "")}
                options={{
                  readOnly: editorReadOnly,
                  minimap: { enabled: false },
                  fontSize: 18,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  padding: { top: 16, bottom: 16 },
                  wordWrap: "on",
                  wrappingIndent: "indent",
                }}
              />
            </div>

            {output && (
              <div className="h-[40%] bg-zinc-950 border-t border-zinc-800 flex flex-col">
                <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800">
                  <div className="flex items-center gap-2 text-sm">
                    {output.status.id === 3 ? (
                      <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <XCircleIcon className="h-4 w-4 text-red-400" />
                    )}
                    <span className={getStatusColor(output.status.id)}>
                      {output.status.description}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {output.time && <span>Time: {output.time}s</span>}
                    {output.memory && <span>Memory: {Math.round(output.memory / 1024)}KB</span>}
                  </div>
                </div>
                <ScrollArea className="flex-1 p-4">
                  <div className="font-mono text-sm space-y-2">
                    {output.message && (
                      <div>
                        <div className="text-zinc-500 text-xs mb-1">Message</div>
                        <pre className="text-zinc-200 whitespace-pre-wrap">{output.message}</pre>
                      </div>
                    )}
                    {output.compile_output && (
                      <div>
                        <div className="text-amber-400 text-xs mb-1">Compilation output</div>
                        <pre className="text-amber-200/90 whitespace-pre-wrap">{output.compile_output}</pre>
                      </div>
                    )}
                    {output.stdout && (
                      <div>
                        <div className="text-emerald-400 text-xs mb-1">Output</div>
                        <pre className="text-emerald-300/95 whitespace-pre-wrap">{output.stdout}</pre>
                      </div>
                    )}
                    {output.stderr && (
                      <div>
                        <div className="text-red-400 text-xs mb-1">Error</div>
                        <pre className="text-red-300/95 whitespace-pre-wrap">{output.stderr}</pre>
                      </div>
                    )}
                    {!output.stdout &&
                      !output.stderr &&
                      !output.compile_output &&
                      !output.message && (
                      <div className="text-zinc-500">No output</div>
                    )}
                  </div>
                  <ScrollBar />
                </ScrollArea>
              </div>
            )}
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
export default CodeEditor;
