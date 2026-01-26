from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import database, models, schemas, auth

router = APIRouter()

@router.post("/", response_model=schemas.Vote)
def cast_vote(
    vote: schemas.VoteCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Check if lap exists
    lap = db.query(models.Lap).filter(models.Lap.id == vote.lap_id).first()
    if not lap:
        raise HTTPException(status_code=404, detail="Lap not found")
    
    # Check if user already voted for this lap and same type
    existing_vote = db.query(models.Vote).filter(
        models.Vote.lap_id == vote.lap_id,
        models.Vote.user_id == current_user.id,
        models.Vote.vote_type == vote.vote_type
    ).first()
    
    if existing_vote:
        # Toggle: if vote exists, delete it (unlike buttons)
        db.delete(existing_vote)
        db.commit()
        raise HTTPException(status_code=200, detail="Vote removed")

    # If it's a different type of vote (e.g. upvote when already reported), maybe switch or keep both?
    # For sim racing, usually one or the other.
    
    new_vote = models.Vote(
        lap_id=vote.lap_id,
        user_id=current_user.id,
        vote_type=vote.vote_type
    )
    db.add(new_vote)
    db.commit()
    db.refresh(new_vote)
    
    # Auto-validate if upvotes > 5 (Simple Anti-Fraud/Community Validation)
    upvotes = db.query(models.Vote).filter(models.Vote.lap_id == vote.lap_id, models.Vote.vote_type == "upvote").count()
    if upvotes >= 5 and lap.status == "pending":
        lap.status = "validated"
        db.commit()
        
    return new_vote
