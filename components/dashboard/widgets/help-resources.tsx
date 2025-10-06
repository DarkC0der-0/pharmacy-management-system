"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/context/language-context"
import { 
  HelpCircle, 
  BookOpen, 
  FileText, 
  Video, 
  MessageSquare, 
  Search,
  ExternalLink,
  Mail,
  Phone,
  ChevronRight
} from "lucide-react"
import { useRouter } from "next/navigation"

interface Resource {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  url: string
  type: 'documentation' | 'video' | 'guide' | 'faq' | 'contact'
}

interface HelpResourcesProps {
  settings: {
    showSearch: boolean
    categories: string[]
    contactInfo: boolean
  }
}

export default function HelpResources({ settings }: HelpResourcesProps) {
  const { t } = useLanguage()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  
  // Define all resources
  const allResources: Resource[] = [
    {
      id: 'user-guide',
      title: t("help.user_guide"),
      description: t("help.user_guide_desc"),
      icon: <BookOpen className="h-4 w-4 text-primary" />,
      url: '/help/user-guide',
      type: 'documentation'
    },
    {
      id: 'inventory-guide',
      title: t("help.inventory_guide"),
      description: t("help.inventory_guide_desc"),
      icon: <FileText className="h-4 w-4 text-amber-500" />,
      url: '/help/inventory',
      type: 'guide'
    },
    {
      id: 'pos-guide',
      title: t("help.pos_guide"),
      description: t("help.pos_guide_desc"),
      icon: <FileText className="h-4 w-4 text-blue-500" />,
      url: '/help/pos',
      type: 'guide'
    },
    {
      id: 'prescriptions-guide',
      title: t("help.prescriptions_guide"),
      description: t("help.prescriptions_guide_desc"),
      icon: <FileText className="h-4 w-4 text-purple-500" />,
      url: '/help/prescriptions',
      type: 'guide'
    },
    {
      id: 'video-tutorials',
      title: t("help.video_tutorials"),
      description: t("help.video_tutorials_desc"),
      icon: <Video className="h-4 w-4 text-red-500" />,
      url: '/help/videos',
      type: 'video'
    },
    {
      id: 'faq',
      title: t("help.faq"),
      description: t("help.faq_desc"),
      icon: <MessageSquare className="h-4 w-4 text-green-500" />,
      url: '/help/faq',
      type: 'faq'
    },
    {
      id: 'contact-support',
      title: t("help.contact_support"),
      description: t("help.contact_support_desc"),
      icon: <Mail className="h-4 w-4 text-indigo-500" />,
      url: '/help/contact',
      type: 'contact'
    }
  ]
  
  // Filter resources based on settings and search query
  const filteredResources = allResources
    .filter(resource => {
      // Filter by categories if specified
      if (settings.categories && settings.categories.length > 0) {
        if (!settings.categories.includes(resource.type)) {
          return false
        }
      }
      
      // Filter by search query if any
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          resource.title.toLowerCase().includes(query) || 
          resource.description.toLowerCase().includes(query)
        )
      }
      
      return true
    })
  
  const handleResourceClick = (url: string) => {
    router.push(url)
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <HelpCircle className="h-5 w-5 mr-2 text-primary" />
        <h3 className="font-medium">
          {t("help.title")}
        </h3>
      </div>
      
      {settings.showSearch && (
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("help.search_placeholder")}
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      )}
      
      <div className="space-y-2">
        {filteredResources.map((resource) => (
          <Button
            key={resource.id}
            variant="outline"
            className="w-full justify-start h-auto py-3 px-4"
            onClick={() => handleResourceClick(resource.url)}
          >
            <div className="flex items-start">
              <div className="bg-primary/10 p-1.5 rounded-md">
                {resource.icon}
              </div>
              
              <div className="ml-3 flex-1 text-left">
                <div className="font-medium">
                  {resource.title}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {resource.description}
                </div>
              </div>
              
              <ChevronRight className="h-4 w-4 text-muted-foreground ml-2 mt-1" />
            </div>
          </Button>
        ))}
        
        {filteredResources.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            {searchQuery 
              ? t("help.no_search_results") 
              : t("help.no_resources")
            }
          </div>
        )}
      </div>
      
      {settings.contactInfo && (
        <div className="border-t pt-4 mt-4">
          <h4 className="text-sm font-medium mb-2">
            {t("help.contact_info")}
          </h4>
          
          <div className="space-y-2">
            <div className="flex items-center text-sm">
              <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>+1 (555) 123-4567</span>
            </div>
            
            <div className="flex items-center text-sm">
              <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
              <span>support@pharmacymanagement.com</span>
            </div>
            
            <Button 
              variant="default" 
              size="sm" 
              className="w-full mt-2"
              onClick={() => handleResourceClick('/help/contact')}
            >
              {t("help.get_help")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
