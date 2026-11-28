/**
 * Central type definitions for the voting algorithms (STV and majority).
 * All types used by stvAlgorithm and majorityAlgorithm are defined here.
 */

import type { ElectionStepProps } from '~/data/getAdminElection'
import type { ElectionPageProps } from '~/data/getElection'

// ─── Shared (data layer) ─────────────────────────────────────────────────────

/** Election as provided by getElection (public) or getAdminElection (admin). */
export type Election = ElectionPageProps['election'] | ElectionStepProps['election']

/** Single ballot with votes (candidateId + rank). */
export type Ballot = ElectionPageProps['ballots'][number]

export type CandidateId = Election['candidates'][number]['candidateId']

// ─── STV algorithm ───────────────────────────────────────────────────────────

export type BallotData = Array<CandidateId>

export interface WeightedVote {
  weight: number
  vote: BallotData
}

export type VoteMap = Map<CandidateId, Array<WeightedVote>>

export interface CandidateResult {
  id: CandidateId
  name: string
  voteCount: number
  isSelectedThisRound: boolean
  isSelected: boolean
  isEliminatedThisRound: boolean
  isEliminated: boolean
}

export interface VotingRoundResult {
  round: number
  candidateResults: Array<CandidateResult>
  /** Votes not counted for any candidate: empty ballots plus exhausted votes. */
  emptyVotes: number
  /** Votes whose remaining preferences were all elected or eliminated before this round. */
  exhaustedVotes: number
  tieBreaker?: boolean
}

export interface Winner {
  id: CandidateId
  name: string
}

export type ValidVotingResult = {
  validResult: true
  totalVotes: number
  nonEmptyVotes: number
  quota: number
  roundResults: Array<VotingRoundResult>
  winners: Array<Winner>
  ballots: Array<Ballot>
}

export type InvalidVotingResult = {
  validResult: false
  totalVotes: number
  voterCount: number
}

export type VotingResult = ValidVotingResult | InvalidVotingResult

// ─── Majority algorithm ──────────────────────────────────────────────────────

export interface MajorityCandidateResult {
  id: CandidateId
  name: string
  voteCount: number
}

export interface MajorityWinner {
  id: CandidateId
  name: string
}

export type ValidMajorityResult = {
  validResult: true
  totalVotes: number
  nonEmptyVotes: number
  candidateResults: Array<MajorityCandidateResult>
  winners: Array<MajorityWinner>
  ballots: Array<MajorityBallot>
}

export type InvalidMajorityResult = {
  validResult: false
  totalVotes: number
  voterCount: number
}

export type MajorityResult = ValidMajorityResult | InvalidMajorityResult
