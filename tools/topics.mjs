export const topics = [
  { id: 'fde', name: 'FDE', description: '前线部署工程，从客户现场到可复用的交付方法。' },
  { id: 'ontology', name: 'Ontology 本体论', description: '业务对象、关系与规则，以及本体在行业里的应用。' },
  { id: 'agent', name: 'Agent 工程', description: '智能体的设计、记忆、工具调用与评测。' },
  { id: 'coding', name: 'AI 编程', description: '从编码助手到研发平台，关注开发和交付实践。' },
  { id: 'langgraph', name: 'LangGraph', description: '从图和节点到持久化、中断与部署的系列笔记。' },
  { id: 'enterprise', name: '企业 AI', description: '行业应用、组织协作与业务价值。' },
  { id: 'research', name: 'AI 基础与研究', description: '基础概念、技术资料和研究笔记。' }
];

const patterns = {
  fde: /\bFDE\b|前线部署|前沿部署|forward deployed/i,
  ontology: /ontology|本体论|本体库|本体平台|本体建模|业务本体|本体建设|语义模型/i,
  langgraph: /langgraph/i,
  coding: /AI\s*(?:coding|编程|研发)|Claude Code|Codex|编程助手|代码评审/i,
  research: /论文|研究综述|\bRSI\b|递归自进化|基础概念|核心概念|资料收藏/i,
  enterprise: /企业|行业应用|业务价值|组织智能|数字化转型|商业模式/i,
  agent: /agents?\b|智能体|Harness|\bRAG\b|模型幻觉|Loop Engineering/i
};

export function topicsFor(post) {
  if (post.topics != null) {
    if (!Array.isArray(post.topics) || !post.topics.length ||
        post.topics.some(id => !topics.some(topic => topic.id === id)) ||
        new Set(post.topics).size !== post.topics.length) {
      throw new Error(`分组无效或重复：${post.title}`);
    }
    return post.topics;
  }

  const match = text => Object.keys(patterns).filter(id => patterns[id].test(text));
  const selected = match([post.title, ...post.tags].join(' '));
  if (selected.length) return selected.slice(0, 3);
  const secondary = match(post.summary || '');
  return secondary.length ? secondary.slice(0, 2) : ['notes'];
}

export const fallbackTopic = { id: 'notes', name: '其他笔记', description: '尚未归入现有专题的文章。' };
