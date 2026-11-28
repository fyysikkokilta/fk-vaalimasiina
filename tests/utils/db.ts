import type { APIRequestContext } from '@playwright/test'
import { randomInt } from 'node:crypto'

import { shuffleWithSeed } from '~/algorithm/shuffleWithSeed'

import { clearTables } from './routes/db'
import { changeStatus, createElection } from './routes/elections'
import { createVoters } from './routes/voters'
import { createVotes } from './routes/votes'

export type Election = Awaited<ReturnType<typeof createElection>>
export type Candidate = Election['candidates'][number]
export type Voter = Awaited<ReturnType<typeof createVoters>>[number]
export type Ballot = Awaited<ReturnType<typeof createVotes>>[number]
export type Vote = Ballot['votes'][number]

export const resetDatabase = async (request: APIRequestContext) => {
  await request.post('/api/revalidate', {
    data: {
      paths: ['/[locale]/elections', '/[locale]/audit', '/[locale]/admin']
    }
  })
  return clearTables()
}

export const insertElection = async (
  data: {
    title: string
    description: string
    seats: number
    candidatesData: Array<{ name: string }>
    status: 'CREATED' | 'UPDATING' | 'ONGOING' | 'FINISHED' | 'CLOSED'
    votingMethod?: 'STV' | 'MAJORITY'
  },
  request: APIRequestContext
) => {
  await request.post('/api/revalidate', {
    data: {
      paths: ['/[locale]/elections', '/[locale]/audit', '/[locale]/admin']
    }
  })
  return createElection(data)
}

export const changeElectionStatus = async (
  electionId: string,
  status: 'CREATED' | 'UPDATING' | 'ONGOING' | 'FINISHED' | 'CLOSED',
  request: APIRequestContext
) => {
  await request.post('/api/revalidate', {
    data: {
      paths: ['/[locale]/elections', '/[locale]/audit', '/[locale]/admin']
    }
  })
  return changeStatus(electionId, status)
}

export const insertVoters = async (data: { electionId: string; emails: Array<string> }) => {
  return createVoters(data.electionId, data.emails)
}

export const insertVotes = async (data: {
  electionId: string
  voterIdBallotPairs: Array<{
    voterId: string
    ballot: Array<{ candidateId: string; rank: number }>
  }>
}) => {
  return createVotes(data.electionId, data.voterIdBallotPairs)
}

export const createElectionWithVotersAndBallots = async (
  title: string,
  description: string,
  seats: number,
  status: 'CREATED' | 'UPDATING' | 'ONGOING' | 'FINISHED' | 'CLOSED',
  candidateCount: number,
  voteCount: number,
  request: APIRequestContext
) => {
  const election = await insertElection(
    {
      title,
      description,
      seats,
      candidatesData: Array.from({ length: candidateCount }, (_, i) => ({
        name: `Candidate ${i + 1}`
      })),
      status
    },
    request
  )
  const voters = await insertVoters({
    electionId: election.electionId,
    emails: Array.from({ length: voteCount }, (_, i) => `email${i + 1}@email.com`)
  })
  const ballots = await insertVotes({
    electionId: election.electionId,
    voterIdBallotPairs: voters.map((voter) => ({
      voterId: voter.voterId,
      ballot: shuffleWithSeed(
        Array.from({ length: candidateCount }, (_, i) => i + 1),
        randomInt(0, 1000).toString()
      )
        .map((preference, i) => ({
          candidateId: election.candidates[i].candidateId,
          rank: preference
        }))
        .toSorted((a, b) => a.rank - b.rank)
        .slice(0, randomInt(0, candidateCount))
    }))
  })

  return { election, voters, ballots }
}

export const createMajorityElectionWithVotersAndBallots = async (
  title: string,
  description: string,
  seats: number,
  status: 'ONGOING' | 'FINISHED' | 'CLOSED',
  candidateNames: Array<string>,
  voterEmails: Array<string>,
  request: APIRequestContext,
  ballots?: Array<{ candidateIndex: number | null }>
) => {
  const election = await insertElection(
    {
      title,
      description,
      seats,
      candidatesData: candidateNames.map((name) => ({ name })),
      status,
      votingMethod: 'MAJORITY'
    },
    request
  )
  const voters = await insertVoters({
    electionId: election.electionId,
    emails: voterEmails
  })
  if (ballots !== undefined && ballots.length !== 0) {
    if (ballots.length !== voters.length) {
      throw new Error('ballots length must match voters length')
    }
    const voterIdBallotPairs = ballots.map((ballot, i) => {
      const vote =
        ballot.candidateIndex !== null
          ? [
              {
                candidateId: election.candidates[ballot.candidateIndex].candidateId,
                rank: 1
              }
            ]
          : []
      return { voterId: voters[i].voterId, ballot: vote }
    })
    const createdBallots = await insertVotes({
      electionId: election.electionId,
      voterIdBallotPairs
    })
    return { election, voters, ballots: createdBallots }
  }
  return { election, voters, ballots: [] }
}
