"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Search, AlertTriangle, Info, X, Plus } from "lucide-react"

interface DrugInteraction {
  id: string
  drug1: string
  drug2: string
  severity: "minor" | "moderate" | "major"
  description: string
  clinicalEffect: string
  management: string
}

interface SelectedDrug {
  id: string
  name: string
  genericName: string
  category: string
}

const severityConfig = {
  minor: { color: "bg-green-500", label: "Minor", textColor: "text-green-800" },
  moderate: { color: "bg-yellow-500", label: "Moderate", textColor: "text-yellow-800" },
  major: { color: "bg-red-500", label: "Major", textColor: "text-red-800" },
}

export default function DrugInteractionsPage() {
  const [selectedDrugs, setSelectedDrugs] = useState<SelectedDrug[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<SelectedDrug[]>([])
  const [interactions, setInteractions] = useState<DrugInteraction[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchTerm.length > 2) {
      searchDrugs()
    } else {
      setSearchResults([])
    }
  }, [searchTerm])

  useEffect(() => {
    if (selectedDrugs.length > 1) {
      checkInteractions()
    } else {
      setInteractions([])
    }
  }, [selectedDrugs])

  const searchDrugs = async () => {
    try {
      const response = await fetch(`/api/drugs/search?q=${encodeURIComponent(searchTerm)}`)
      const data = await response.json()
      setSearchResults(data)
    } catch (error) {
      console.error("Error searching drugs:", error)
    }
  }

  const checkInteractions = async () => {
    setLoading(true)
    try {
      const drugIds = selectedDrugs.map((drug) => drug.id)
      const response = await fetch("/api/drug-interactions/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drugIds }),
      })
      const data = await response.json()
      setInteractions(data)
    } catch (error) {
      console.error("Error checking interactions:", error)
    } finally {
      setLoading(false)
    }
  }

  const addDrug = (drug: SelectedDrug) => {
    if (!selectedDrugs.find((d) => d.id === drug.id)) {
      setSelectedDrugs([...selectedDrugs, drug])
    }
    setSearchTerm("")
    setSearchResults([])
  }

  const removeDrug = (drugId: string) => {
    setSelectedDrugs(selectedDrugs.filter((drug) => drug.id !== drugId))
  }

  const majorInteractions = interactions.filter((i) => i.severity === "major")
  const moderateInteractions = interactions.filter((i) => i.severity === "moderate")
  const minorInteractions = interactions.filter((i) => i.severity === "minor")

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Drug Interaction Checker</h1>
        <Badge variant="outline" className="flex items-center gap-1">
          <Info className="h-3 w-3" />
          {interactions.length} interactions found
        </Badge>
      </div>

      {/* Drug Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Medications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Label htmlFor="drugSearch">Search for medications</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="drugSearch"
                placeholder="Type medication name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            {searchResults.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
                {searchResults.map((drug) => (
                  <button
                    key={drug.id}
                    onClick={() => addDrug(drug)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 border-b last:border-b-0"
                  >
                    <div className="font-medium">{drug.name}</div>
                    <div className="text-sm text-gray-600">
                      {drug.genericName} • {drug.category}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected Drugs */}
          {selectedDrugs.length > 0 && (
            <div>
              <Label>Selected Medications ({selectedDrugs.length})</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedDrugs.map((drug) => (
                  <Badge key={drug.id} variant="secondary" className="flex items-center gap-1">
                    {drug.name}
                    <X className="h-3 w-3 cursor-pointer" onClick={() => removeDrug(drug.id)} />
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interaction Results */}
      {selectedDrugs.length > 1 && (
        <div className="space-y-4">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Interaction Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{majorInteractions.length}</div>
                  <div className="text-sm text-gray-600">Major</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{moderateInteractions.length}</div>
                  <div className="text-sm text-gray-600">Moderate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{minorInteractions.length}</div>
                  <div className="text-sm text-gray-600">Minor</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Major Interactions Alert */}
          {majorInteractions.length > 0 && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Critical:</strong> {majorInteractions.length} major drug interaction(s) detected. Immediate
                clinical review required.
              </AlertDescription>
            </Alert>
          )}

          {/* Detailed Interactions */}
          {loading ? (
            <div className="flex items-center justify-center h-32">Checking interactions...</div>
          ) : (
            <div className="space-y-4">
              {[...majorInteractions, ...moderateInteractions, ...minorInteractions].map((interaction, index) => (
                <motion.div
                  key={interaction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={
                      interaction.severity === "major"
                        ? "border-red-200"
                        : interaction.severity === "moderate"
                          ? "border-yellow-200"
                          : "border-green-200"
                    }
                  >
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">
                          {interaction.drug1} + {interaction.drug2}
                        </CardTitle>
                        <Badge className={`${severityConfig[interaction.severity].color} text-white`}>
                          {severityConfig[interaction.severity].label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <h4 className="font-medium mb-1">Description</h4>
                        <p className="text-sm text-gray-600">{interaction.description}</p>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="font-medium mb-1">Clinical Effect</h4>
                        <p className="text-sm text-gray-600">{interaction.clinicalEffect}</p>
                      </div>

                      <Separator />

                      <div>
                        <h4 className="font-medium mb-1">Management</h4>
                        <p className="text-sm text-gray-600">{interaction.management}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {interactions.length === 0 && !loading && (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-green-600 mb-2">
                  <Info className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-medium mb-2">No Interactions Found</h3>
                <p className="text-gray-600">The selected medications do not have any known interactions.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {selectedDrugs.length <= 1 && (
        <Card>
          <CardContent className="text-center py-12">
            <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Add Medications to Check</h3>
            <p className="text-gray-600">Select at least 2 medications to check for potential interactions.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
