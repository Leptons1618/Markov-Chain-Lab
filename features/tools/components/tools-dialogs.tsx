"use client"

import { Loader2, FolderOpen, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import type { MarkovChain, SavedDesign } from "@/core/domain/types"

interface ToolsDialogsProps {
  chain: MarkovChain
  saveDialogOpen: boolean
  setSaveDialogOpen: (open: boolean) => void
  saveName: string
  setSaveName: (name: string) => void
  handleSaveConfirm: () => void
  savingDesign: boolean
  libraryOpen: boolean
  setLibraryOpen: (open: boolean) => void
  loadingDesigns: boolean
  savedDesigns: SavedDesign[]
  loadDesign: (design: SavedDesign) => void
  deletingDesign: string | null
  setDeleteDesignDialogOpen: (open: boolean) => void
  setDesignToDelete: (design: SavedDesign | null) => void
  unsavedChangesDialogOpen: boolean
  setUnsavedChangesDialogOpen: (open: boolean) => void
  handleUnsavedChangesDiscard: () => void
  handleUnsavedChangesSave: () => void
  deleteDesignDialogOpen: boolean
  setDeleteDesignDialogOpenState: (open: boolean) => void
  designToDelete: SavedDesign | null
  deleteDesign: (id: string) => void
  setDesignToDeleteState: (design: SavedDesign | null) => void
}

export function ToolsDialogs({
  chain,
  saveDialogOpen,
  setSaveDialogOpen,
  saveName,
  setSaveName,
  handleSaveConfirm,
  savingDesign,
  libraryOpen,
  setLibraryOpen,
  loadingDesigns,
  savedDesigns,
  loadDesign,
  deletingDesign,
  setDeleteDesignDialogOpen,
  setDesignToDelete,
  unsavedChangesDialogOpen,
  setUnsavedChangesDialogOpen,
  handleUnsavedChangesDiscard,
  handleUnsavedChangesSave,
  deleteDesignDialogOpen,
  setDeleteDesignDialogOpenState,
  designToDelete,
  deleteDesign,
  setDesignToDeleteState,
}: ToolsDialogsProps) {
  return (
    <>
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Design</DialogTitle>
            <DialogDescription>Give your Markov chain design a name to save it for later.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="design-name">Design Name</Label>
              <Input
                id="design-name"
                placeholder="e.g., Weather Model, Random Walk..."
                value={saveName}
                onChange={(event) => setSaveName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSaveConfirm()
                  }
                }}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              States: {chain.states.length} | Transitions: {chain.transitions.length}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveConfirm} disabled={savingDesign}>
              {savingDesign ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Design"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={libraryOpen} onOpenChange={setLibraryOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Saved Designs</DialogTitle>
            <DialogDescription>Load or delete your saved Markov chain designs.</DialogDescription>
          </DialogHeader>
          <div className="max-h-96 overflow-y-auto">
            {loadingDesigns ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="mb-3 h-8 w-8 animate-spin text-muted-foreground" />
                <p className="text-muted-foreground">Loading designs...</p>
              </div>
            ) : savedDesigns.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <FolderOpen className="mx-auto mb-3 h-12 w-12 opacity-50" />
                <p>No saved designs yet</p>
                <p className="mt-1 text-sm">Click Save to store your current design</p>
              </div>
            ) : (
              <div className="space-y-2">
                {savedDesigns.map((design) => (
                  <Card key={design.id} className="transition-all hover:bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{design.name}</h4>
                          <div className="mt-1 flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{design.chain.states.length} states</span>
                            <span>{design.chain.transitions.length} transitions</span>
                            <span>{new Date(design.savedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" onClick={() => loadDesign(design)} className="transition-all duration-150">
                            Load
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              setDesignToDelete(design)
                              setDeleteDesignDialogOpen(true)
                            }}
                            className="transition-all duration-150"
                            disabled={deletingDesign === design.id}
                          >
                            {deletingDesign === design.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLibraryOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={unsavedChangesDialogOpen} onOpenChange={setUnsavedChangesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Unsaved Changes</DialogTitle>
            <DialogDescription>
              You have unsaved changes. Do you want to save before creating a new design?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUnsavedChangesDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleUnsavedChangesDiscard}>
              Discard
            </Button>
            <Button onClick={handleUnsavedChangesSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDesignDialogOpen} onOpenChange={setDeleteDesignDialogOpenState}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Design</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{designToDelete?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDesignDialogOpenState(false)
                setDesignToDeleteState(null)
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (designToDelete) {
                  deleteDesign(designToDelete.id)
                }
              }}
              disabled={deletingDesign === designToDelete?.id}
            >
              {deletingDesign === designToDelete?.id ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
