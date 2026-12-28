// quest.js — этапы: start -> collectGifts -> activateTrees -> returnToCat -> done
export class QuestManager {
    constructor(giftsTotal = 3) {
      this.state = "start";
      this.giftsCollected = 0;
      this.giftsTotal = giftsTotal;
      this.treesActivated = 0;
      this.treesTotal = 3;
  
      this.dialogueActive = false;
      this.dialogueQueue = [];
      this.dialogueSpeaker = "";
      this.currentLine = "";
      this.onDialogueEnd = null;
  
      this.dialogueEl = document.getElementById("dialogue");
      this.speakerEl = document.getElementById("dialogue-speaker");
      this.textEl = document.getElementById("dialogue-text");
      this.questEl = document.getElementById("quest-text");
      this.giftsEl = document.getElementById("gifts");
      this.giftsTotalEl = document.getElementById("gifts-total");
    }
  
    setQuestText(text) {
      if (this.questEl) this.questEl.textContent = text;
    }
  
    updateGiftsUI() {
      if (this.giftsEl) this.giftsEl.textContent = String(this.giftsCollected);
      if (this.giftsTotalEl) this.giftsTotalEl.textContent = String(this.giftsTotal);
    }
  
    startDialogue(speaker, lines, onEnd = null) {
      if (this.dialogueActive) return;
      if (!lines || lines.length === 0) return;
  
      this.dialogueActive = true;
      this.dialogueSpeaker = speaker;
      this.dialogueQueue = [...lines];
      this.onDialogueEnd = onEnd;
  
      this.speakerEl.textContent = speaker;
      this.dialogueEl.classList.remove("hidden");
      this._nextLine();
    }
  
    _nextLine() {
      if (this.dialogueQueue.length === 0) {
        this.endDialogue();
        return;
      }
      this.currentLine = this.dialogueQueue.shift();
      this.textEl.textContent = this.currentLine;
    }
  
    advanceDialogue() {
      if (!this.dialogueActive) return;
      this._nextLine();
    }
  
    endDialogue() {
      if (!this.dialogueActive) return;
      this.dialogueActive = false;
      this.dialogueEl.classList.add("hidden");
      this.dialogueQueue = [];
      this.currentLine = "";
      const cb = this.onDialogueEnd;
      this.onDialogueEnd = null;
      if (typeof cb === "function") cb();
    }
  
    onGiftCollected() {
      this.giftsCollected++;
      this.updateGiftsUI();
      if (this.giftsCollected >= this.giftsTotal && this.state === "collectGifts") {
        this.state = "activateTrees";
        this.setQuestText("Активируй 3 ёлки в Мурино");
      }
    }
  
    onTreeActivated() {
      this.treesActivated++;
      if (this.treesActivated >= this.treesTotal && this.state === "activateTrees") {
        this.state = "returnToCat";
        this.setQuestText("Вернись к Коту-Калько!");
      }
    }
  }