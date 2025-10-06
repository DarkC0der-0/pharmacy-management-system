'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CreditCard, Plus, Trash2, CheckCircle } from 'lucide-react'

interface SavedCard {
  id: string
  last4: string
  brand: string
  expMonth: number
  expYear: number
  isDefault: boolean
}

export function PaymentMethods() {
  const [cards, setCards] = useState<SavedCard[]>([
    {
      id: '1',
      last4: '4242',
      brand: 'Visa',
      expMonth: 12,
      expYear: 2025,
      isDefault: true,
    },
    {
      id: '2',
      last4: '5555',
      brand: 'Mastercard',
      expMonth: 8,
      expYear: 2024,
      isDefault: false,
    },
  ])

  const handleSetDefault = (id: string) => {
    setCards(cards.map(card => ({
      ...card,
      isDefault: card.id === id,
    })))
  }

  const handleDelete = (id: string) => {
    setCards(cards.filter(card => card.id !== id))
  }

  const getCardIcon = (brand: string) => {
    return <CreditCard className="w-5 h-5" />
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Saved Payment Methods</CardTitle>
            <CardDescription>Manage your saved cards</CardDescription>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Card
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {cards.map(card => (
          <div
            key={card.id}
            className="flex items-center justify-between p-4 border rounded-lg"
          >
            <div className="flex items-center gap-4">
              {getCardIcon(card.brand)}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {card.brand} •••• {card.last4}
                  </span>
                  {card.isDefault && (
                    <Badge variant="outline" className="text-xs">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Default
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Expires {card.expMonth}/{card.expYear}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!card.isDefault && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSetDefault(card.id)}
                >
                  Set as Default
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(card.id)}
                disabled={card.isDefault}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {cards.length === 0 && (
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-muted-foreground">No saved payment methods</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
