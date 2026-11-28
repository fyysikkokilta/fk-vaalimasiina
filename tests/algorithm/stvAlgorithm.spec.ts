import { expect, test } from '@playwright/test'

import { shuffleWithSeed } from '~/algorithm/shuffleWithSeed'
import { calculateSTVResult } from '~/algorithm/stvAlgorithm'
import type { Ballot, Election } from '~/algorithm/types'

const createElection = (candidates: Array<string>, seats: number) =>
  ({
    electionId: 'test-election',
    title: 'Test Election',
    description: 'A test election',
    status: 'ONGOING' as const,
    candidates: candidates.map((name, index) => ({
      candidateId: index.toString(),
      electionId: 'test-election',
      name
    })),
    seats,
    date: new Date(),
    csvFilePath: null,
    votingMethod: 'STV'
  }) satisfies Election

const createBallot = (votes: Array<string>) =>
  ({
    votes: votes.map((candidateId, i) => ({
      candidateId,
      rank: i + 1
    }))
  }) satisfies Ballot

test.describe('STV Algorithm', () => {
  test('should select single candidate with no votes', () => {
    const election = createElection(['Alice'], 1)
    const ballots: Array<Ballot> = []
    const result = calculateSTVResult(election, ballots, 0)
    expect(result).toEqual({
      ballots: [],
      nonEmptyVotes: 0,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 0
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 0,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        }
      ]
    })
  })

  test('should select single candidate with one vote', () => {
    const election = createElection(['Alice'], 1)
    const ballots = [createBallot(['0'])]
    const result = calculateSTVResult(election, ballots, 1)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            }
          ]
        }
      ],
      nonEmptyVotes: 1,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 1
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 1,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        }
      ]
    })
  })

  test('should select single candidate from multiple candidates with one vote', () => {
    const election = createElection(['Alice', 'Bob'], 1)
    const ballots = [createBallot(['1'])]
    const result = calculateSTVResult(election, ballots, 1)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            }
          ]
        }
      ],
      nonEmptyVotes: 1,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Alice',
              voteCount: 0
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Bob',
              voteCount: 1
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 1,
      validResult: true,
      winners: [
        {
          id: '1',
          name: 'Bob'
        }
      ]
    })
  })

  test('should select two candidates from two candidates with one vote', () => {
    const election = createElection(['Alice', 'Bob'], 2)
    const ballots = [createBallot(['1', '0'])]
    const result = calculateSTVResult(election, ballots, 1)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            }
          ]
        }
      ],
      nonEmptyVotes: 1,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 0
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Bob',
              voteCount: 1
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 1,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        },
        {
          id: '1',
          name: 'Bob'
        }
      ]
    })
  })

  test('should select two candidates from two candidates with two votes', () => {
    const election = createElection(['Alice', 'Bob'], 2)
    const ballots = [createBallot(['1', '0']), createBallot(['0', '1'])]
    const result = calculateSTVResult(election, ballots, 2)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            }
          ]
        }
      ],
      nonEmptyVotes: 2,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 1
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Bob',
              voteCount: 1
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 2,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        },
        {
          id: '1',
          name: 'Bob'
        }
      ]
    })
  })

  test('should select two candidates from three candidates with two votes', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 2)
    const ballots = [createBallot(['1', '0']), createBallot(['0', '1'])]
    const result = calculateSTVResult(election, ballots, 2)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            }
          ]
        }
      ],
      nonEmptyVotes: 2,
      quota: 1,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 1
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Bob',
              voteCount: 1
            },
            {
              id: '2',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Charlie',
              voteCount: 0
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        }
      ],
      totalVotes: 2,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        },
        {
          id: '1',
          name: 'Bob'
        }
      ]
    })
  })

  test('should select correct candidate with multiple candidates and voting rounds', () => {
    const election = {
      ...createElection(['Alice', 'Bob', 'Charlie'], 2),
      // An ID whose round 1 tie-break drops Charlie from the three-way tie
      electionId: 'tie-break-election'
    }
    const ballots = [
      createBallot(['1', '0', '2']),
      createBallot(['0', '1', '2']),
      createBallot(['2', '1', '0']),
      createBallot(['1', '2', '0']),
      createBallot(['0', '2', '1']),
      createBallot(['2', '0', '1'])
    ]
    const result = calculateSTVResult(election, ballots, 6)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '2',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '2',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '2',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '2',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        }
      ],
      nonEmptyVotes: 6,
      quota: 3,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Alice',
              voteCount: 2
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Bob',
              voteCount: 2
            },
            {
              id: '2',
              isEliminated: true,
              isEliminatedThisRound: true,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Charlie',
              voteCount: 2
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: true
        },
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 3
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Bob',
              voteCount: 3
            },
            {
              id: '2',
              isEliminated: true,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Charlie',
              voteCount: 0
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 2,
          tieBreaker: false
        }
      ],
      totalVotes: 6,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        },
        {
          id: '1',
          name: 'Bob'
        }
      ]
    })
  })

  test('should select correct candidates with decimal votes', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 2)
    const ballots = [
      createBallot(['2', '1', '0']),
      createBallot(['0', '1', '2']),
      createBallot(['2', '1', '0']),
      createBallot(['1', '2', '0']),
      createBallot(['0', '2', '1']),
      createBallot(['2', '0', '1']),
      createBallot(['2', '0', '1']),
      createBallot(['0', '1', '2']),
      createBallot(['2', '1', '0']),
      createBallot(['2', '1', '0']),
      createBallot(['2', '0', '1']),
      createBallot(['2', '0', '1'])
    ]
    const result = calculateSTVResult(election, ballots, 12)
    expect(result).toEqual({
      ballots: [
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '2',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '1',
              rank: 1
            },
            {
              candidateId: '2',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '2',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '0',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '2',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '1',
              rank: 2
            },
            {
              candidateId: '0',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        },
        {
          votes: [
            {
              candidateId: '2',
              rank: 1
            },
            {
              candidateId: '0',
              rank: 2
            },
            {
              candidateId: '1',
              rank: 3
            }
          ]
        }
      ],
      nonEmptyVotes: 12,
      quota: 5,
      roundResults: [
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Alice',
              voteCount: 3
            },
            {
              id: '1',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Bob',
              voteCount: 1
            },
            {
              id: '2',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Charlie',
              voteCount: 8
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 1,
          tieBreaker: false
        },
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Alice',
              voteCount: 4.5
            },
            {
              id: '1',
              isEliminated: true,
              isEliminatedThisRound: true,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Bob',
              voteCount: 2.5
            },
            {
              id: '2',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: false,
              name: 'Charlie',
              voteCount: 5
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 2,
          tieBreaker: false
        },
        {
          candidateResults: [
            {
              id: '0',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: true,
              name: 'Alice',
              voteCount: 7
            },
            {
              id: '1',
              isEliminated: true,
              isEliminatedThisRound: false,
              isSelected: false,
              isSelectedThisRound: false,
              name: 'Bob',
              voteCount: 0
            },
            {
              id: '2',
              isEliminated: false,
              isEliminatedThisRound: false,
              isSelected: true,
              isSelectedThisRound: false,
              name: 'Charlie',
              voteCount: 5
            }
          ],
          emptyVotes: 0,
          exhaustedVotes: 0,
          round: 3,
          tieBreaker: false
        }
      ],
      totalVotes: 12,
      validResult: true,
      winners: [
        {
          id: '0',
          name: 'Alice'
        },
        {
          id: '2',
          name: 'Charlie'
        }
      ]
    })
  })

  test('should handle more votes than voters', () => {
    const election = createElection(['Alice', 'Bob'], 1)
    const ballots = [createBallot(['0']), createBallot(['1']), createBallot(['0'])]
    const result = calculateSTVResult(election, ballots, 2)
    expect(result.validResult).toBe(false)
  })

  test('should handle tie-breaking between candidates', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 2)
    const ballots = [createBallot(['0']), createBallot(['1']), createBallot(['2'])]
    const result = calculateSTVResult(election, ballots, 3)
    expect(result.validResult).toBe(true)
    if (!result.validResult) {
      return
    }
    expect(result.roundResults[0].tieBreaker).toBe(true)
    expect(result.roundResults[0].candidateResults.filter((c) => c.isSelected)).toHaveLength(0)
    expect(result.roundResults[1].candidateResults.filter((c) => c.isSelected)).toHaveLength(2)
  })

  test('should handle all empty votes', () => {
    const election = createElection(['Alice', 'Bob'], 1)
    const ballots = [createBallot([]), createBallot([]), createBallot([])]
    const result = calculateSTVResult(election, ballots, 3)
    expect(result.validResult).toBe(true)
    if (!result.validResult) {
      return
    }
    expect(result.roundResults[0].emptyVotes).toBe(3)
  })

  test('should handle exact quota matches', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 2)
    const ballots = [
      createBallot(['0']),
      createBallot(['0']),
      createBallot(['1']),
      createBallot(['1']),
      createBallot(['2'])
    ]
    const result = calculateSTVResult(election, ballots, 5)
    expect(result.validResult).toBe(true)
    if (!result.validResult) {
      return
    }
    expect(result.quota).toBe(2)
    expect(result.winners).toHaveLength(2)
  })

  test('should handle maximum preference numbers', () => {
    const election = createElection(['A', 'B', 'C', 'D', 'E'], 2)
    const ballot = createBallot(['0', '1', '2', '3', '4'])
    const result = calculateSTVResult(election, [ballot], 1)
    expect(result.validResult).toBe(true)
    if (!result.validResult) {
      return
    }
    expect(result.roundResults[0].candidateResults[0].voteCount).toBe(1)
  })

  test('should handle FK Captain 2022', () => {
    const election = createElection(['A', 'B', 'C', 'D', 'E', 'F'], 2)
    const ballots = [
      ['5', '3', '4', '2', '7', '6'],
      ['3', '4', '5', '6', '2', '7'],
      ['3', '4', '6', '7', '5', '2'],
      ['3', '4', '5', '6', '7', '2'],
      ['3', '4', '5', '6', '2', '7'],
      ['3', '4', '5', '6', '7', '2'],
      ['3', '4', '6', '5', '7'],
      ['3', '4', '5', '2', '6', '7'],
      ['3', '4', '6', '2', '5', '7'],
      ['3', '4', '6', '7', '5', '2'],
      ['3', '4', '6', '7', '5', '2'],
      ['3', '4', '6', '2', '7', '5'],
      ['3', '4', '7', '5', '6', '2'],
      ['3', '4', '6', '5', '7', '2'],
      ['3', '4', '5', '6', '7', '2'],
      ['3', '4', '6', '7', '2', '5'],
      ['3', '4', '6', '7', '5', '2'],
      ['3', '4', '6', '5', '7', '2'],
      ['3', '4', '6', '5', '2', '7'],
      ['3', '4', '7', '5', '6', '2'],
      ['3', '4', '6', '5', '2', '7'],
      ['3', '4', '6', '5', '7', '2'],
      ['3', '4', '6', '5', '7', '2'],
      ['3', '4', '6', '5', '7', '2'],
      ['3', '4', '5', '6', '7', '2'],
      ['3', '4', '6', '5', '2', '7'],
      ['3', '5', '4', '6', '2', '7'],
      ['3', '5', '4', '2', '6', '7'],
      ['3', '5', '4', '2', '7', '6'],
      ['3', '5', '4', '6', '2', '7'],
      ['3', '5', '6', '2', '7', '4'],
      ['3', '5', '2', '6', '4', '7'],
      ['3', '5', '2'],
      ['3', '5', '6', '7', '4', '2'],
      ['3', '5', '4', '6', '2', '7'],
      ['3', '5', '4', '6', '7', '2'],
      ['3', '5', '7'],
      ['3', '5'],
      ['3', '7', '5', '6', '2', '4'],
      ['3', '7', '4', '6'],
      ['3', '6', '2', '4', '5', '7'],
      ['3', '6'],
      ['3', '6', '5', '4', '7', '2'],
      ['3', '6', '5', '4', '7'],
      ['3', '6', '5', '4', '7', '2'],
      ['4', '3', '5', '7'],
      ['4', '7', '3'],
      ['4', '3', '6', '5', '2', '7'],
      ['4', '5', '2', '3', '6', '7'],
      ['4', '3', '6', '5', '2', '7'],
      ['4', '6', '2', '3', '5', '7'],
      ['4', '6', '7', '3', '5', '2'],
      ['4', '6', '7', '5', '3', '2'],
      ['4', '7', '5', '3', '2', '6'],
      ['4', '6', '5', '7', '3', '2'],
      ['4', '3', '7', '5', '6', '2'],
      ['4', '6', '7', '3'],
      ['4', '6'],
      ['4', '3', '5', '6', '7', '2'],
      ['4', '6', '3'],
      ['4', '3', '5', '7'],
      ['5', '3', '7', '4', '6', '2'],
      ['5', '7', '4', '6', '3', '2'],
      ['5', '4'],
      ['5', '6', '7', '2', '3', '4'],
      ['5', '4', '6', '3', '7', '2'],
      ['5', '7', '2', '6', '4'],
      ['5', '3', '4', '7', '6', '2'],
      ['5', '4', '2', '3', '7', '6'],
      ['5', '6', '2', '3', '4', '7'],
      ['5', '6', '7', '4', '3', '2'],
      ['6', '4', '3', '2', '7', '5'],
      ['6', '4', '3', '5', '7', '2'],
      ['6', '3', '4', '5'],
      ['6', '2', '4', '7', '3', '5'],
      ['6', '3', '7', '5'],
      ['6', '4', '7', '2', '5', '3'],
      ['6', '3', '4', '7', '2', '5'],
      ['6', '4', '3', '2', '7', '5'],
      ['6', '5'],
      ['6', '4', '3', '2', '7'],
      ['6', '2', '4', '7', '3', '5'],
      ['6', '4', '7', '3', '5', '2'],
      ['6', '4', '7'],
      ['6', '2', '4', '7', '3', '5'],
      ['6', '4', '7', '3', '5', '2'],
      ['6', '4', '7', '5', '3', '2'],
      ['6', '2', '5', '3', '7', '4'],
      ['7', '3', '4', '2', '6', '5'],
      ['7', '3', '4', '6', '5', '2'],
      ['7', '2', '3', '4', '6', '5'],
      ['7', '5', '4', '3', '6', '2'],
      ['7', '5', '3', '4', '2', '6'],
      ['7', '5', '2', '4', '3', '6'],
      ['7', '5', '3', '2', '6', '4'],
      ['7', '5', '4', '2', '3', '6'],
      ['7', '3', '5', '4', '2', '6'],
      ['7', '3', '5', '4', '2', '6'],
      ['7', '3'],
      ['2', '3'],
      ['2', '3', '4', '5'],
      ['2', '4', '3', '6', '5', '7'],
      ['2', '4', '3', '7', '5', '6'],
      ['2', '6', '3', '4', '5', '7'],
      ['4', '3', '7', '2', '5', '6'],
      ['4', '3'],
      ['4', '6', '3', '2', '5'],
      ['4', '3', '5', '2'],
      ['4', '5', '3', '2', '6', '7'],
      ['4', '3', '7'],
      ['4', '5', '6', '3', '7', '2'],
      ['4', '7', '5', '3', '6', '2'],
      ['4', '5', '6'],
      ['4', '3', '5', '6'],
      ['4', '3', '5', '6', '2', '7'],
      ['4', '7', '5', '3', '2', '6'],
      ['4', '3', '6', '7', '5', '2'],
      ['4', '6', '2', '7', '3', '5'],
      ['4', '7'],
      ['4', '3', '5', '6', '2', '7'],
      ['4', '7', '3', '2', '5', '6'],
      ['4', '3', '7', '6'],
      ['4', '3', '6', '5', '7', '2']
    ].map((votes) => createBallot(votes.map((v) => String(Number(v) - 2))))

    const result = calculateSTVResult(election, ballots, 123)

    expect(result.validResult).toBe(true)
    if (!result.validResult) {
      return
    }
    expect(result.winners).toHaveLength(2)
    expect(result.winners[0].id).toBe('1')
    expect(result.winners[1].id).toBe('2')
    expect(result.quota).toBe(42)
    expect(result.roundResults).toHaveLength(4)
    expect(result.roundResults).toEqual([
      {
        candidateResults: [
          {
            id: '0',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'A',
            voteCount: 5
          },
          {
            id: '1',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: true,
            isSelectedThisRound: true,
            name: 'B',
            voteCount: 44
          },
          {
            id: '2',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'C',
            voteCount: 35
          },
          {
            id: '3',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'D',
            voteCount: 11
          },
          {
            id: '4',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'E',
            voteCount: 17
          },
          {
            id: '5',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'F',
            voteCount: 11
          }
        ],
        emptyVotes: 0,
        exhaustedVotes: 0,
        round: 1,
        tieBreaker: false
      },
      {
        candidateResults: [
          {
            id: '0',
            isEliminated: true,
            isEliminatedThisRound: true,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'A',
            voteCount: 5
          },
          {
            id: '1',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: true,
            isSelectedThisRound: false,
            name: 'B',
            voteCount: 42
          },
          {
            id: '2',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'C',
            voteCount: 36.13636363636367
          },
          {
            id: '3',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'D',
            voteCount: 11.54545454545454
          },
          {
            id: '4',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'E',
            voteCount: 17.227272727272734
          },
          {
            id: '5',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'F',
            voteCount: 11.09090909090909
          }
        ],
        emptyVotes: -4.263256414560601e-14,
        exhaustedVotes: 0,
        round: 2,
        tieBreaker: false
      },
      {
        candidateResults: [
          {
            id: '0',
            isEliminated: true,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'A',
            voteCount: 0
          },
          {
            id: '1',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: true,
            isSelectedThisRound: false,
            name: 'B',
            voteCount: 42
          },
          {
            id: '2',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'C',
            voteCount: 39.13636363636367
          },
          {
            id: '3',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'D',
            voteCount: 11.54545454545454
          },
          {
            id: '4',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'E',
            voteCount: 18.227272727272734
          },
          {
            id: '5',
            isEliminated: true,
            isEliminatedThisRound: true,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'F',
            voteCount: 11.09090909090909
          }
        ],
        emptyVotes: 0.9999999999999574,
        exhaustedVotes: 1,
        round: 3,
        tieBreaker: false
      },
      {
        candidateResults: [
          {
            id: '0',
            isEliminated: true,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'A',
            voteCount: 0
          },
          {
            id: '1',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: true,
            isSelectedThisRound: false,
            name: 'B',
            voteCount: 42
          },
          {
            id: '2',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: true,
            isSelectedThisRound: true,
            name: 'C',
            voteCount: 42.181818181818215
          },
          {
            id: '3',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'D',
            voteCount: 18.590909090909086
          },
          {
            id: '4',
            isEliminated: false,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'E',
            voteCount: 18.227272727272734
          },
          {
            id: '5',
            isEliminated: true,
            isEliminatedThisRound: false,
            isSelected: false,
            isSelectedThisRound: false,
            name: 'F',
            voteCount: 0
          }
        ],
        emptyVotes: 1.9999999999999574,
        exhaustedVotes: 2,
        round: 4,
        tieBreaker: false
      }
    ])
  })

  test('should not pass a surplus to a candidate elected in the same round', () => {
    const election = createElection(['Alice', 'Bob', 'Carol', 'Dave'], 3)
    const ballots = [
      ...Array.from({ length: 5 }, () => createBallot(['0', '1', '2'])),
      ...Array.from({ length: 4 }, () => createBallot(['1', '3'])),
      createBallot(['2']),
      createBallot(['3'])
    ]
    const result = calculateSTVResult(election, ballots, 11)
    if (!result.validResult) {
      throw new Error('Expected a valid STV result')
    }
    expect(result.quota).toBe(3)

    // Alice (5) and Bob (4) both reach the quota in round 1. Alice's surplus of 2 must skip
    // Bob and go to Carol; Bob's own surplus of 1 goes to Dave.
    const [round1, round2] = result.roundResults
    expect(round1.candidateResults.filter((c) => c.isSelectedThisRound).map((c) => c.name)).toEqual(
      ['Alice', 'Bob']
    )
    const voteCountOf = (name: string) =>
      round2.candidateResults.find((c) => c.name === name)?.voteCount
    expect(voteCountOf('Carol')).toBeCloseTo(3)
    expect(voteCountOf('Dave')).toBeCloseTo(2)
    expect(result.winners.map((w) => w.name)).toEqual(['Alice', 'Bob', 'Carol'])
  })

  test('should seed every tie-break with the round number', () => {
    const election = {
      ...createElection(['Alice', 'Bob', 'Charlie', 'Dave'], 1),
      // An ID for which the round seeds pick differently than the plain election ID
      electionId: 'tie-break-election'
    }
    const ballots = [
      ...Array.from({ length: 4 }, () => createBallot(['0'])),
      ...Array.from({ length: 2 }, () => createBallot(['1'])),
      ...Array.from({ length: 2 }, () => createBallot(['2'])),
      ...Array.from({ length: 2 }, () => createBallot(['3']))
    ]
    const result = calculateSTVResult(election, ballots, 10)
    if (!result.validResult) {
      throw new Error('Expected a valid STV result')
    }

    const tiedInRound1 = ['Bob', 'Charlie', 'Dave']
    const droppedInRound1 = shuffleWithSeed(tiedInRound1, `${election.electionId}-round-1`)[0]
    const tiedInRound2 = tiedInRound1.filter((name) => name !== droppedInRound1)
    const droppedInRound2 = shuffleWithSeed(tiedInRound2, `${election.electionId}-round-2`)[0]
    // The plain election ID must pick differently here, otherwise this test proves nothing
    expect(shuffleWithSeed(tiedInRound1, election.electionId)[0]).not.toBe(droppedInRound1)
    expect(shuffleWithSeed(tiedInRound2, election.electionId)[0]).not.toBe(droppedInRound2)

    const droppedIn = (roundIndex: number) =>
      result.roundResults[roundIndex].candidateResults
        .filter((c) => c.isEliminatedThisRound)
        .map((c) => c.name)
    expect(result.roundResults[0].tieBreaker).toBe(true)
    expect(droppedIn(0)).toEqual([droppedInRound1])
    expect(result.roundResults[1].tieBreaker).toBe(true)
    expect(droppedIn(1)).toEqual([droppedInRound2])
    expect(result.winners.map((w) => w.name)).toEqual(['Alice'])
  })

  test('should count votes exhausted by eliminations', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 1)
    const ballots = [
      createBallot(['0']),
      createBallot(['0']),
      createBallot(['1']),
      createBallot(['1']),
      createBallot(['2']),
      createBallot([])
    ]
    const result = calculateSTVResult(election, ballots, 6)
    if (!result.validResult) {
      throw new Error('Expected a valid STV result')
    }

    // Round 1 drops Charlie (1 vote, no next preference); round 2 drops Alice or Bob (2 votes)
    expect(result.roundResults.map((r) => r.exhaustedVotes)).toEqual([0, 1, 3])
    // Empty votes are the one empty ballot plus the exhausted votes
    expect(result.roundResults.map((r) => r.emptyVotes)).toEqual([1, 2, 4])
  })

  test('should count the exhausted part of a surplus', () => {
    const election = createElection(['Alice', 'Bob', 'Charlie'], 2)
    const ballots = [
      ...Array.from({ length: 4 }, () => createBallot(['0'])),
      createBallot(['1']),
      createBallot(['2'])
    ]
    const result = calculateSTVResult(election, ballots, 6)
    if (!result.validResult) {
      throw new Error('Expected a valid STV result')
    }

    // Alice is elected with 4 votes against a quota of 3; her surplus of 1 has nowhere to go
    expect(result.quota).toBe(3)
    expect(result.roundResults[0].exhaustedVotes).toBe(0)
    expect(result.roundResults[1].exhaustedVotes).toBeCloseTo(1)
  })
})
