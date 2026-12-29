<template>
  <view class="member-profile-page">
    <!-- 用户资料卡（两段式结构：上身份与操作、下全宽简介） -->
    <view v-if="profile" class="profile-header-card">
      <view class="profile-top-row">
        <image v-if="profile.avatar" :src="profile.avatar" mode="aspectFill" class="profile-avatar" />
        <view v-else class="profile-avatar profile-avatar-fallback">{{ (profile.name || '?').charAt(0) }}</view>

        <view class="profile-identity">
          <view class="profile-name-row">
            <text class="profile-name ellipsis-1">{{ profile.name }}</text>
            <text class="profile-role-badge" :class="isExpertRole(profile.role) ? 'is-expert' : 'is-member'">
              {{ roleLabelMap[profile.role] || '星友' }}
            </text>
          </view>

          <view class="profile-sub-row">
            <text v-if="isExpertRole(profile.role) && cleanRoleTitle" class="profile-role-title ellipsis-1">
              {{ cleanRoleTitle }}
            </text>
            <template v-if="profile.memberNo">
              <text v-if="isExpertRole(profile.role) && cleanRoleTitle" class="profile-meta-dot">·</text>
              <text class="profile-meta-num">NO. {{ profile.memberNo }}</text>
            </template>
            <template v-if="showJoinedDays && profile.joinedDays">
              <text class="profile-meta-dot">·</text>
              <text class="profile-meta-days">同行 {{ profile.joinedDays }}</text>
            </template>
          </view>
        </view>

        <view v-if="isExpertRole(profile.role)" class="profile-ask-btn" @tap="handleAsk">
          向TA提问
        </view>
      </view>

      <view v-if="profile.bio" class="profile-bio-block">
        <text class="profile-bio">{{ profile.bio }}</text>
      </view>
    </view>

    <!-- 资讯分区抬头 -->
    <view class="posts-section-head">
      <text class="section-title">发布资讯</text>
      <text class="section-count">{{ authorPosts.length }}</text>
    </view>

    <!-- TA 发布的资讯流 -->
    <view v-if="authorPosts.length" class="posts-stream">
      <view v-for="p in authorPosts" :key="p.id" class="post-card-shell">
        <PostCard :post="p" />
      </view>
    </view>

    <view v-else class="empty-feed-card">
      <text class="empty-title">暂无发布资讯</text>
    </view>

    <VipJoinModal />
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { appState, actions, getMemberNoMap } from '../../store/community.js';
import PostCard from '../../components/PostCard.vue';
import VipJoinModal from '../../components/VipJoinModal.vue';

const profileName = ref('');

const roleLabelMap = {
  founder: '星主',
  partner: '合伙人',
  guest: '嘉宾',
  assistant: '小助理',
  vip: '会员',
  member: '星友'
};

const isExpertRole = (role) => ['founder', 'partner', 'guest'].includes(role);

// 按姓名解析用户：优先补全成员名录中的编号、头衔、简介与同行天数，再兜底帖子/评论作者
const profile = computed(() => {
  const name = profileName.value;
  if (!name) return null;
  const member = appState.members.find(m => m.name === name);
  const authorPost = appState.posts.find(p => p.author.name === name);
  const noMap = getMemberNoMap();
  if (member || authorPost) {
    return {
      name,
      avatar: (member && member.avatar) || (authorPost && authorPost.author.avatar) || '',
      role: (member && member.role) || (authorPost && authorPost.author.role) || 'member',
      roleTitle: (member && member.roleTitle) || (authorPost && authorPost.author.roleTitle) || '',
      bio: (member && member.bio) || (authorPost && authorPost.author.bio) || '',
      joinedDays: (member && member.joinedDays) || '',
      memberNo: member ? ((typeof member.memberNo === 'number' && member.memberNo > 0) ? member.memberNo : (noMap[member.id] || 0)) : 0
    };
  }
  for (const p of appState.posts) {
    const c = (p.comments || []).find(c => c.author && c.author.name === name);
    if (c) {
      return { name, avatar: c.author.avatar || '', role: c.author.role || 'member', roleTitle: '', bio: '', joinedDays: '', memberNo: 0 };
    }
  }
  return { name, avatar: '', role: 'member', roleTitle: '', bio: '', joinedDays: '', memberNo: 0 };
});

const cleanRoleTitle = computed(() => {
  const raw = (profile.value && profile.value.roleTitle) || '';
  return raw.replace(/^(星主|核心合伙人|合伙人|特邀专家|嘉宾)\s*[·/|]\s*/, '').trim();
});

const showJoinedDays = computed(() => {
  const role = profile.value && profile.value.role;
  return role === 'vip' || role === 'member';
});

const authorPosts = computed(() => {
  if (!profileName.value) return [];
  return appState.posts.filter(p => p.author.name === profileName.value);
});

const handleAsk = () => {
  if (!profile.value) return;
  if (actions.checkVipPermission('向星主与嘉宾提问为会员专享，开通会员立即向专家提问')) {
    uni.navigateTo({ url: `/pages/feed/publish?mode=question&target=${encodeURIComponent(profile.value.name)}` });
  }
};

onLoad((query) => {
  if (query && query.name) {
    profileName.value = decodeURIComponent(query.name);
  }
});
</script>

<style lang="scss">
page {
  background-color: #f6f7f9 !important;
}
</style>

<style scoped>
.member-profile-page {
  min-height: 100vh;
  background-color: #f6f7f9;
  padding: 12px 14px calc(28px + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

/* 用户资料卡 */
.profile-header-card {
  background: #ffffff;
  border-radius: 8px;
  border: 0.5px solid rgba(15, 23, 42, 0.06);
  padding: 16px;
  margin-bottom: 14px;
}

.profile-top-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.profile-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 1.5px solid rgba(15, 23, 42, 0.07);
  flex-shrink: 0;
  background: #f1f5f9;
}

.profile-avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #f59e0b;
  font-size: 22px;
  font-weight: 700;
}

.profile-identity {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.profile-name-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.profile-name {
  font-size: 17px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.2px;
}

.profile-role-badge {
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 2.5px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}

.profile-role-badge.is-expert {
  background: #fff7ed;
  color: #ea580c;
  border: 0.5px solid #fdba74;
}

.profile-role-badge.is-member {
  background: #eff6ff;
  color: #2563eb;
  border: 0.5px solid #93c5fd;
}

.profile-sub-row {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex-wrap: wrap;
}

.profile-role-title {
  font-size: 12.5px;
  font-weight: 500;
  color: #475569;
  max-width: 100%;
}

.profile-meta-dot {
  font-size: 11.5px;
  color: #cbd5e1;
  flex-shrink: 0;
}

.profile-meta-num {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.profile-meta-days {
  font-size: 12px;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.profile-ask-btn {
  flex-shrink: 0;
  background: #059669;
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  cursor: pointer;
}

.profile-ask-btn:active {
  opacity: 0.88;
}

/* 全宽简介区 */
.profile-bio-block {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 0.5px solid rgba(15, 23, 42, 0.06);
}

.profile-bio {
  display: block;
  font-size: 13.5px;
  color: #475569;
  line-height: 1.62;
}

/* 资讯分区抬头 */
.posts-section-head {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 0 2px 10px;
}

.section-title {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f172a;
}

.section-count {
  font-size: 12.5px;
  font-weight: 600;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

/* 资讯流 */
.posts-stream {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.post-card-shell {
  border-radius: 8px;
  overflow: hidden;
  border: 0.5px solid rgba(15, 23, 42, 0.06);
  background: #ffffff;
}

.post-card-shell :deep(.post-card-container) {
  border-radius: 8px;
}

/* 空状态 */
.empty-feed-card {
  background: #ffffff;
  border-radius: 8px;
  border: 0.5px solid rgba(15, 23, 42, 0.06);
  padding: 44px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-title {
  font-size: 13.5px;
  color: #94a3b8;
}

.ellipsis-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
