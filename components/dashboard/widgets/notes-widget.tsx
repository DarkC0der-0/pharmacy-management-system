"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/context/language-context"
import { 
  StickyNote, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  X,
  Clock
} from "lucide-react"
import { logger } from "@/lib/logger"
import { formatRelativeTime } from "@/lib/formatters"

interface Note {
  id: string
  content: string
  createdAt: string
  updatedAt: string
  color: string
}

interface NotesWidgetProps {
  settings: {
    limit: number
    allowEdit: boolean
  }
}

export default function NotesWidget({ settings }: NotesWidgetProps) {
  const { t } = useLanguage()
  const [notes, setNotes] = useState<Note[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState("")
  const [newNoteContent, setNewNoteContent] = useState("")
  const [isAddingNote, setIsAddingNote] = useState(false)
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        // In a real implementation, this would fetch from an API
        // For now, we'll generate mock data
        
        const noteColors = [
          'bg-yellow-100 border-yellow-300',
          'bg-blue-100 border-blue-300',
          'bg-green-100 border-green-300',
          'bg-pink-100 border-pink-300',
          'bg-purple-100 border-purple-300'
        ]
        
        const mockData: Note[] = Array.from({ length: 5 }, (_, i) => {
          const daysAgo = Math.floor(Math.random() * 7)
          const createdAt = new Date()
          createdAt.setDate(createdAt.getDate() - daysAgo)
          
          const hoursAgo = Math.floor(Math.random() * 24)
          const updatedAt = new Date(createdAt)
          updatedAt.setHours(updatedAt.getHours() + hoursAgo)
          
          return {
            id: `note-${i + 600}`,
            content: `This is note ${i + 1}. It contains some important information that needs to be remembered.`,
            createdAt: createdAt.toISOString(),
            updatedAt: updatedAt.toISOString(),
            color: noteColors[Math.floor(Math.random() * noteColors.length)]
          }
        })
        
        // Sort by updated date (newest first)
        mockData.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        
        setNotes(mockData)
      } catch (error) {
        logger.error("Failed to fetch notes", { 
          module: "dashboard", 
          metadata: { error } 
        })
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  const handleAddNote = () => {
    if (!newNoteContent.trim()) return
    
    const noteColors = [
      'bg-yellow-100 border-yellow-300',
      'bg-blue-100 border-blue-300',
      'bg-green-100 border-green-300',
      'bg-pink-100 border-pink-300',
      'bg-purple-100 border-purple-300'
    ]
    
    const now = new Date().toISOString()
    
    const newNote: Note = {
      id: `note-${Date.now()}`,
      content: newNoteContent,
      createdAt: now,
      updatedAt: now,
      color: noteColors[Math.floor(Math.random() * noteColors.length)]
    }
    
    setNotes([newNote, ...notes])
    setNewNoteContent("")
    setIsAddingNote(false)
  }
  
  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter(note => note.id !== id))
  }
  
  const startEditingNote = (note: Note) => {
    setEditingNoteId(note.id)
    setEditContent(note.content)
  }
  
  const saveEditedNote = (id: string) => {
    if (!editContent.trim()) return
    
    setNotes(notes.map(note => 
      note.id === id 
        ? { 
            ...note, 
            content: editContent, 
            updatedAt: new Date().toISOString() 
          } 
        : note
    ))
    
    setEditingNoteId(null)
    setEditContent("")
  }
  
  const cancelEditing = () => {
    setEditingNoteId(null)
    setEditContent("")
  }
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-24">
        <StickyNote className="h-5 w-5 animate-pulse text-primary" />
      </div>
    )
  }
  
  // Limit the number of notes shown
  const displayNotes = notes.slice(0, settings.limit || 3)
  
  return (
    <div className="space-y-4">
      {!isAddingNote ? (
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full"
          onClick={() => setIsAddingNote(true)}
        >
          <Plus className="h-4 w-4 mr-1" />
          {t("notes.add_note")}
        </Button>
      ) : (
        <div className="space-y-2">
          <Textarea 
            placeholder={t("notes.enter_note")}
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex justify-end space-x-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsAddingNote(false)}
            >
              <X className="h-4 w-4 mr-1" />
              {t("common.cancel")}
            </Button>
            <Button 
              variant="default" 
              size="sm"
              onClick={handleAddNote}
              disabled={!newNoteContent.trim()}
            >
              <Check className="h-4 w-4 mr-1" />
              {t("common.save")}
            </Button>
          </div>
        </div>
      )}
      
      <div className="space-y-3">
        {displayNotes.length > 0 ? (
          displayNotes.map((note) => (
            <div 
              key={note.id} 
              className={`p-3 border rounded-md ${note.color}`}
            >
              {editingNoteId === note.id ? (
                <div className="space-y-2">
                  <Textarea 
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="min-h-[80px] bg-white/80"
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={cancelEditing}
                    >
                      <X className="h-4 w-4 mr-1" />
                      {t("common.cancel")}
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm"
                      onClick={() => saveEditedNote(note.id)}
                      disabled={!editContent.trim()}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      {t("common.save")}
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="whitespace-pre-wrap break-words">
                    {note.content}
                  </div>
                  
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatRelativeTime(note.updatedAt)}
                    </div>
                    
                    <div className="flex space-x-1">
                      {settings.allowEdit && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6"
                          onClick={() => startEditingNote(note)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => handleDeleteNote(note.id)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            {t("notes.no_notes")}
          </div>
        )}
      </div>
      
      {notes.length > settings.limit && (
        <div className="text-xs text-muted-foreground text-right">
          {t("common.showing_x_of_y", { 
            x: settings.limit.toString(), 
            y: notes.length.toString() 
          })}
        </div>
      )}
    </div>
  )
}
