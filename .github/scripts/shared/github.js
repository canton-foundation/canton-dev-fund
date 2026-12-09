// Shared GitHub plumbing for the PR check scripts (intake-check,
// rfp-category-check). Wraps github-script's client for one pull request.
// File content is read through the API as data, never executed.

'use strict';

function client(github, context) {
  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;
  const issue_number = pr.number;
  const labels = pr.labels.map(l => l.name);

  const findComment = async marker => {
    const comments = await github.paginate(github.rest.issues.listComments, { owner, repo, issue_number, per_page: 100 });
    return comments.find(c => c.user?.type === 'Bot' && c.body?.includes(marker)) || null;
  };
  const addLabels = names => github.rest.issues.addLabels({ owner, repo, issue_number, labels: names });
  const removeLabel = name => github.rest.issues.removeLabel({ owner, repo, issue_number, name }).catch(() => {});

  return {
    pr,
    labels,
    hasLabel: name => labels.includes(name),

    listFiles: () => github.paginate(github.rest.pulls.listFiles, { owner, repo, pull_number: issue_number, per_page: 100 }),

    // A file as it is in the PR's latest commit (which may be on a fork).
    async readFile(path) {
      const resp = await github.rest.repos.getContent({
        owner: pr.head.repo.owner.login, repo: pr.head.repo.name, path, ref: pr.head.sha,
      });
      return Buffer.from(resp.data.content, 'base64').toString('utf8');
    },

    findComment,
    createComment: body => github.rest.issues.createComment({ owner, repo, issue_number, body }),

    // One bot comment per PR, found by its marker and edited in place.
    async upsertComment(marker, body) {
      const existing = await findComment(marker);
      if (!existing) return github.rest.issues.createComment({ owner, repo, issue_number, body });
      if (existing.body !== body) return github.rest.issues.updateComment({ owner, repo, comment_id: existing.id, body });
    },

    addLabels,
    removeLabel,

    // Add or remove a label so it matches `on`.
    async setLabel(name, on) {
      if (on && !labels.includes(name)) await addLabels([name]);
      else if (!on && labels.includes(name)) await removeLabel(name);
    },
  };
}

module.exports = { client };
