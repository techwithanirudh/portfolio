import { unstable_cache } from 'next/cache'
import { activity, githubUser } from '@/constants/config'
import { env } from '@/env'
import { octokit } from '@/lib/github'
import {
  type GitHubEvent,
  isSupportedEvent,
  type PushCommit,
} from './event-types'

const { limit } = activity

interface PushEventPayload {
  before?: string
  head?: string
}

interface ActivityEventItem {
  commits?: PushCommit[]
  event: GitHubEvent
}

const getPushEventCommits = async (
  event: GitHubEvent
): Promise<PushCommit[]> => {
  const payload = event.payload as PushEventPayload
  const repoName = event.repo.name

  if (!(payload.before && payload.head)) {
    return []
  }

  const [repoOwner, repo] = repoName.split('/')
  if (!(repoOwner && repo)) {
    return []
  }

  try {
    const comparison = await octokit.rest.repos.compareCommits({
      base: payload.before,
      head: payload.head,
      owner: repoOwner,
      repo,
    })

    return comparison.data.commits.slice(0, 3).map((commit) => ({
      message: commit.commit.message.split('\n')[0] ?? commit.commit.message,
      sha: commit.sha,
    }))
  } catch (error) {
    console.error('GitHub compare commits failed:', error)
    return []
  }
}

const getCachedActivityItems = unstable_cache(
  async (): Promise<ActivityEventItem[]> => {
    if (!env.GITHUB_TOKEN) {
      return []
    }

    const activity = await octokit.rest.activity.listPublicEventsForUser({
      // The filter drops event types the feed doesn't show, so fetch extra
      per_page: limit * 3,
      username: githubUser,
    })

    const events = activity.data.filter(isSupportedEvent).slice(0, limit)

    return Promise.all(
      events.map(async (event) => ({
        commits:
          event.type === 'PushEvent'
            ? await getPushEventCommits(event)
            : undefined,
        event,
      }))
    )
  },
  ['github-activity', githubUser],
  { revalidate: 5 * 60 }
)

export const getActivityItems = async (): Promise<ActivityEventItem[]> => {
  try {
    return await getCachedActivityItems()
  } catch (error) {
    console.error('GitHub activity fetch failed:', error)
    return []
  }
}
