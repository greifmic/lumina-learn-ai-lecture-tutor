
import React, { useState } from 'react';
import Layout from './components/Layout';
import { AppTab, Course, Lecture, ExamType } from './types';
import { extractSlidesAsImages } from './utils/pdfProcessor';
import { 
  generateLectureSummary, 
  generateFlashcards, 
  generateLectureAudio, 
  generateQuestionnaire,
  updateLectureSummary,
  generateCheatSheet,
  updateCheatSheet
} from './services/gemini';
import SummaryView from './components/SummaryView';
import CheatSheetView from './components/CheatSheetView';
import TutorAI from './components/TutorAI';
import CardsView from './components/CardsView';
import AudioView from './components/AudioView';
import TestView from './components/TestView';
import CourseSidebar from './components/CourseSidebar';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.SUMMARY);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLectureId, setActiveLectureId] = useState<string | 'master'>('master');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showNewCourseModal, setShowNewCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseExamType, setNewCourseExamType] = useState<ExamType>(ExamType.WRITTEN);

  const activeCourse = courses.find(c => c.id === activeCourseId) || null;
  
  const getDisplayData = () => {
    if (!activeCourse) return null;
    if (activeLectureId === 'master') {
      return {
        pages: activeCourse.lectures.flatMap(l => l.pages),
        summaryMarkdown: activeCourse.masterSummary,
        cheatSheetMarkdown: activeCourse.masterCheatSheet,
        flashcards: activeCourse.masterFlashcards,
        questionnaire: activeCourse.masterQuestionnaire,
        extractedText: activeCourse.masterExtractedText,
        title: activeCourse.name,
        isMaster: true,
        examType: activeCourse.examType
      };
    }
    const lecture = activeCourse.lectures.find(l => l.id === activeLectureId);
    if (!lecture) return null;
    return {
      pages: lecture.pages,
      summaryMarkdown: lecture.summaryMarkdown,
      cheatSheetMarkdown: lecture.cheatSheetMarkdown,
      flashcards: lecture.flashcards,
      questionnaire: lecture.questionnaire,
      extractedText: lecture.extractedText,
      title: lecture.fileName,
      isMaster: false,
      examType: activeCourse.examType
    };
  };

  const displayData = getDisplayData();

  const createCourse = () => {
    if (!newCourseName.trim()) return;
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      name: newCourseName,
      examType: newCourseExamType,
      lectures: [],
      masterSummary: "",
      masterCheatSheet: "",
      masterFlashcards: [],
      masterQuestionnaire: [],
      masterExtractedText: ""
    };
    setCourses([...courses, newCourse]);
    setActiveCourseId(newCourse.id);
    setActiveLectureId('master');
    setNewCourseName("");
    setShowNewCourseModal(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !activeCourse) return;

    setIsProcessing(true);
    setError(null);

    try {
      const { images, fullText } = await extractSlidesAsImages(file);
      const imageParts = images.map(img => ({ inlineData: { data: img, mimeType: 'image/jpeg' } }));
      
      const lectureSummary = await generateLectureSummary(imageParts, activeCourse.examType);
      const lectureCheatSheet = await generateCheatSheet(imageParts, activeCourse.examType);
      const lectureCards = await generateFlashcards(fullText, activeCourse.examType);
      const lectureQuiz = await generateQuestionnaire(fullText, activeCourse.examType);

      const newLecture: Lecture = {
        id: `lecture-${Date.now()}`,
        fileName: file.name,
        pages: images,
        summaryMarkdown: lectureSummary,
        cheatSheetMarkdown: lectureCheatSheet,
        flashcards: lectureCards,
        questionnaire: lectureQuiz,
        extractedText: fullText,
        timestamp: Date.now()
      };

      let updatedMasterSummary: string;
      let updatedMasterCheatSheet: string;

      if (activeCourse.lectures.length === 0) {
        updatedMasterSummary = lectureSummary;
        updatedMasterCheatSheet = lectureCheatSheet;
      } else {
        updatedMasterSummary = await updateLectureSummary(
          activeCourse.masterSummary, 
          imageParts, 
          activeCourse.lectures.flatMap(l => l.pages).length,
          activeCourse.examType
        );
        updatedMasterCheatSheet = await updateCheatSheet(
          activeCourse.masterCheatSheet,
          imageParts,
          activeCourse.examType
        );
      }

      const updatedCourse: Course = {
        ...activeCourse,
        lectures: [...activeCourse.lectures, newLecture],
        masterSummary: updatedMasterSummary,
        masterCheatSheet: updatedMasterCheatSheet,
        masterFlashcards: [...activeCourse.masterFlashcards, ...lectureCards],
        masterQuestionnaire: [...activeCourse.masterQuestionnaire, ...lectureQuiz],
        masterExtractedText: activeCourse.masterExtractedText + "\n" + fullText
      };

      setCourses(courses.map(c => c.id === activeCourseId ? updatedCourse : c));
      setActiveLectureId(newLecture.id);
    } catch (err) {
      console.error(err);
      setError("Failed to process slides.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <CourseSidebar 
        courses={courses} 
        activeCourseId={activeCourseId} 
        setActiveCourseId={(id) => { setActiveCourseId(id); setActiveLectureId('master'); }}
        onNewCourse={() => setShowNewCourseModal(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Layout 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          isProcessing={isProcessing} 
          hasData={!!activeCourse}
          onReset={() => setActiveCourseId(null)}
        >
          {!activeCourse ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8">
              <div className="max-w-md w-full p-12 bg-white rounded-[3rem] shadow-2xl border border-slate-100 text-center transform transition-all hover:scale-[1.02]">
                <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                  <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Your Knowledge Library</h2>
                <p className="text-slate-500 mb-10 leading-relaxed text-lg">Create course folders and define your exam goals.</p>
                <button 
                  onClick={() => setShowNewCourseModal(true)}
                  className="w-full py-5 bg-blue-600 text-white font-black text-lg rounded-2xl hover:bg-blue-700 transition-all shadow-xl active:scale-95"
                >
                  Create New Course
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden relative">
              <div className="bg-white border-b border-slate-100 px-8 py-3 flex items-center space-x-2 overflow-x-auto no-scrollbar">
                <button 
                  onClick={() => setActiveLectureId('master')}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all whitespace-nowrap uppercase tracking-widest ${activeLectureId === 'master' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  Master View
                </button>
                <div className="h-4 w-px bg-slate-200 mx-2"></div>
                {activeCourse.lectures.map((lecture, idx) => (
                  <button 
                    key={lecture.id}
                    onClick={() => setActiveLectureId(lecture.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${activeLectureId === lecture.id ? 'bg-blue-100 text-blue-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                  >
                    Lecture {idx + 1}
                  </button>
                ))}
                
                <label className="flex items-center cursor-pointer ml-auto pl-4">
                  <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isProcessing} />
                  <div className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-black transition-all flex items-center shadow-lg active:scale-95">
                    <svg className="w-3.5 h-3.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                    Add Lecture
                  </div>
                </label>
              </div>

              {displayData ? (
                <div className="flex-1 overflow-hidden flex flex-col">
                  {activeTab === AppTab.SUMMARY && <SummaryView data={{
                    courseName: displayData.title,
                    summaryMarkdown: displayData.summaryMarkdown,
                    pages: displayData.pages,
                    fileNames: activeCourse.lectures.map(l => l.fileName),
                    isMaster: displayData.isMaster
                  }} />}
                  {activeTab === AppTab.CHEATSHEET && <CheatSheetView data={{
                    courseName: displayData.title,
                    markdown: displayData.cheatSheetMarkdown,
                    pages: displayData.pages,
                    isMaster: displayData.isMaster
                  }} />}
                  {activeTab === AppTab.TUTOR && <TutorAI context={displayData.extractedText} examType={activeCourse.examType} />}
                  {activeTab === AppTab.CARDS && <CardsView cards={displayData.flashcards} />}
                  {activeTab === AppTab.TEST && <TestView questions={displayData.questionnaire} />}
                  {activeTab === AppTab.AUDIO && (
                    <AudioView 
                      audioBase64={activeCourse.audioBase64} 
                      onGenerate={async () => {
                         setIsProcessing(true);
                         try {
                           const audio = await generateLectureAudio(displayData.summaryMarkdown);
                           setCourses(courses.map(c => c.id === activeCourseId ? { ...c, audioBase64: audio } : c));
                         } catch (err) { setError("Audio generation failed."); }
                         finally { setIsProcessing(false); }
                      }} 
                      isProcessing={isProcessing}
                    />
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
                   <div className="max-w-sm">
                     <p className="text-slate-900 font-black text-xl mb-2">Ready for {activeCourse.examType}</p>
                     <p className="text-slate-500 mb-8">Upload slides to start generating tailored content.</p>
                     <label className="inline-block cursor-pointer">
                        <input type="file" accept=".pdf" className="hidden" onChange={handleFileUpload} disabled={isProcessing} />
                        <div className="px-10 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl active:scale-95">
                          Upload First Slides
                        </div>
                     </label>
                   </div>
                </div>
              )}
            </div>
          )}

          {isProcessing && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-[100] flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="font-black text-slate-900 text-lg uppercase tracking-[0.2em] animate-pulse">Prepping for {activeCourse?.examType}</p>
              {error && <p className="mt-4 text-red-500 font-bold">{error}</p>}
            </div>
          )}
        </Layout>
      </div>

      {showNewCourseModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full shadow-2xl border border-slate-200">
            <h3 className="font-black text-slate-900 text-2xl mb-2 tracking-tight">Create Folder</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">Name your course and choose the assessment type.</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-2 tracking-widest">Course Name</label>
                <input 
                  type="text" 
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  placeholder="e.g. Molecular Biology"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-slate-800 font-medium"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-3 tracking-widest">Assessment Format</label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.values(ExamType).map((type) => (
                    <button
                      key={type}
                      onClick={() => setNewCourseExamType(type)}
                      className={`px-4 py-3 rounded-xl text-xs font-bold border-2 transition-all ${
                        newCourseExamType === type 
                          ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-md' 
                          : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-4 mt-10">
              <button onClick={() => setShowNewCourseModal(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
              <button onClick={createCourse} className="flex-1 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-xl active:scale-95">Create Folder</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
