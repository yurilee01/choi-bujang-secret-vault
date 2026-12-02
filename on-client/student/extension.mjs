
// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '로그인·기기·세션 정보');

      const heading = document.createElement('h3');
      heading.textContent = '로그인 및 기기 정보';
      root.appendChild(heading);

      function modeLabel(mode) {
        if (mode === 'demo') return '예제 자료';
        if (mode === 'disconnected') return '연결 없음';
        if (mode === 'connected') return '연결됨';
        return '확인 불가';
      }

      function statusLabel(status, type) {
        if (type === 'device') {
          if (status === 'compliant') return '보안 기준 충족';
          if (status === 'noncompliant') return '보안 기준 미충족';
          return '확인 불가';
        }

        if (type === 'session') {
          if (status === 'active') return '활성';
          if (status === 'expired') return '만료';
          if (status === 'revoked') return '철회됨';
          return '확인 불가';
        }

        return '확인 불가';
      }

      function resourceMessage(resource, label, value) {
        const line = document.createElement('p');
        const name = document.createElement('strong');
        name.textContent = `${label}: `;
        line.appendChild(name);

        let message = '확인 불가';

        if (resource?.status === 'loading') {
          message = '불러오는 중';
        } else if (resource?.status === 'error') {
          const serverMessage = resource.error?.message;
          message = serverMessage
            ? `연결 실패: ${serverMessage}`
            : '연결 실패';
        } else if (resource?.status === 'ok') {
          message = value || '확인 불가';
        }

        line.appendChild(document.createTextNode(message));

        const mode = document.createElement('span');
        mode.textContent = ` · ${modeLabel(resource?.mode)}`;
        line.appendChild(mode);

        root.appendChild(line);
      }

      const meData = me?.status === 'ok' ? me.data : null;
      const userLabel = meData?.user?.label || null;

      resourceMessage(
        me,
        '로그인 사용자',
        userLabel
      );

      let currentDevice = null;

      if (meData?.device && devices?.status === 'ok') {
        const deviceList = Array.isArray(devices.data)
          ? devices.data
          : [];

        currentDevice = deviceList.find(
          device => device.id === meData.device.id
        ) || meData.device;
      }

      const deviceValue = currentDevice
        ? `${currentDevice.label || currentDevice.id || '확인 불가'} · ${statusLabel(currentDevice.status, 'device')}`
        : null;

      resourceMessage(
        devices,
        '현재 기기',
        deviceValue
      );

      let currentSession = null;

      if (meData?.session && sessions?.status === 'ok') {
        const sessionList = Array.isArray(sessions.data)
          ? sessions.data
          : [];

        currentSession = sessionList.find(
          session => session.id === meData.session.id
        ) || meData.session;
      }

      const sessionValue = currentSession
        ? `${currentSession.id || '현재 세션'} · ${statusLabel(currentSession.status, 'session')}`
        : null;

      resourceMessage(
        sessions,
        '로그인 세션',
        sessionValue
      );

      return root;
    },

    renderDecision({ status, mode, data, error, appId } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '업무 앱 접근 판정 결과');

      const heading = document.createElement('h3');
      heading.textContent = '업무 앱 접근 판정';
      root.appendChild(heading);

      function addLine(label, value) {
        const line = document.createElement('p');
        const name = document.createElement('strong');

        name.textContent = `${label}: `;
        line.appendChild(name);

        const content = document.createElement('span');
        content.textContent = value;
        line.appendChild(content);

        root.appendChild(line);
      }

      function addAppId() {
        if (appId != null) {
          addLine('선택한 앱', String(appId));
        }
      }

      function addReasonAndTime() {
        addLine(
          '판정 사유',
          typeof data?.reason === 'string' && data.reason
            ? data.reason
            : '사유 정보 없음'
        );

        addLine(
          '확인 시각',
          typeof data?.checkedAt === 'string' && data.checkedAt
            ? data.checkedAt
            : '확인 시각 정보 없음'
        );
      }

      if (status === 'idle') {
        addLine('상태', '업무 앱을 선택하고 접속을 요청해 주세요.');
        return root;
      }

      if (status === 'loading') {
        addAppId();
        addLine('상태', '서버에서 접근 판정을 확인하고 있습니다.');
        return root;
      }

      if (status === 'error') {
        addAppId();
        addLine('결과', '요청 실패');
        addLine(
          '오류 내용',
          typeof error?.message === 'string' && error.message
            ? error.message
            : '오류 내용을 확인할 수 없습니다.'
        );
        addLine(
          '안내',
          '요청 실패는 접근 거부 판정이 아닙니다. 허용 또는 거부로 판단하지 마세요.'
        );
        return root;
      }

      if (status !== 'ok' || !data || typeof data !== 'object') {
        addAppId();
        addLine('결과', '확인 불가(unknown)');
        addLine('안내', '검증된 접근 판정 결과가 없습니다.');
        return root;
      }

      const decision = data.decision;

      addAppId();

      if (decision === 'allow') {
        addLine('접근 판정', '허용(allow)');
      } else if (decision === 'deny') {
        addLine('접근 판정', '거부(deny)');
      } else if (decision === 'challenge') {
        addLine('접근 판정', '추가 확인 필요(challenge)');
        addLine(
          '안내',
          '서버가 추가 확인을 요구했습니다. 이 화면은 확인 절차를 대신 수행하지 않습니다.'
        );
      } else {
        const originalValue = decision == null
          ? '값 없음'
          : String(decision);

        addLine('접근 판정', '확인 불가(unknown)');
        addLine('서버 원래 판정값', originalValue);
        addLine(
          '안내',
          '판정값을 확인할 수 없습니다. 허용으로 간주하지 마세요.'
        );
      }

      addReasonAndTime();

      return root;
    },

    renderEvents({ status, mode, data, error } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '본인 접속 기록 및 XDR 경보');

      const heading = document.createElement('h3');
      heading.textContent = '접속 기록 및 XDR 경보';
      root.appendChild(heading);

      function addMessage(message) {
        const paragraph = document.createElement('p');
        paragraph.textContent = message;
        root.appendChild(paragraph);
      }

      if (status === 'loading') {
        addMessage('기록을 불러오는 중입니다.');
        return root;
      }

      if (status === 'error') {
        addMessage('기록을 불러오지 못했습니다');

        if (error?.code === 'CONTRACT_MISMATCH') {
          addMessage(
            '기록 데이터의 계약을 확인할 수 없습니다. 확인되지 않은 기록은 표시하지 않습니다.'
          );
        }

        if (typeof error?.message === 'string' && error.message) {
          addMessage(error.message);
        }

        return root;
      }

      if (status !== 'ok' || !Array.isArray(data)) {
        addMessage('기록 데이터를 확인할 수 없습니다.');
        addMessage('확인 불가(unknown)');
        return root;
      }

      // 전달받은 배열을 복사한 뒤 최신순으로 정렬한다.
      // 원본 data 배열은 변경하지 않는다.
      const events = [...data].sort((a, b) => {
        const timeA = Date.parse(a.at);
        const timeB = Date.parse(b.at);

        if (Number.isFinite(timeA) && Number.isFinite(timeB)) {
          return timeB - timeA;
        }

        return String(b.at).localeCompare(String(a.at));
      });

      if (events.length === 0) {
        addMessage('표시할 기록이 없습니다');
        return root;
      }

      function kindLabel(kind) {
        if (kind === 'access') return '접속 기록';
        if (kind === 'xdr') return 'XDR 경보';
        return `확인 불가(${String(kind)})`;
      }

      function accessLabel(value) {
        if (value === 'allowed') return '허용됨';
        if (value === 'denied') return '거부됨';
        if (value === 'unknown') return '확인 불가(unknown)';
        return '확인 불가(unknown)';
      }

      function sessionLabel(value) {
        if (value === 'active') return '활성';
        if (value === 'expired') return '만료';
        if (value === 'revoked') return '회수됨';
        if (value === 'unknown') return '확인 불가(unknown)';
        return '확인 불가(unknown)';
      }

      function deviceLabel(value) {
        if (value === 'compliant') return '기준 충족';
        if (value === 'noncompliant') return '기준 미충족';
        if (value === 'unknown') return '확인 불가(unknown)';
        return '확인 불가(unknown)';
      }

      function formatTime(value) {
        if (typeof value !== 'string') return '시각 정보 없음';

        const parsed = new Date(value);

        if (Number.isNaN(parsed.getTime())) {
          return value;
        }

        return parsed.toLocaleString('ko-KR');
      }

      function createSelect(labelText, options) {
        const wrapper = document.createElement('label');
        wrapper.textContent = labelText;

        const select = document.createElement('select');
        select.setAttribute('aria-label', labelText);

        for (const optionData of options) {
          const option = document.createElement('option');
          option.value = optionData.value;
          option.textContent = optionData.label;
          select.appendChild(option);
        }

        wrapper.appendChild(select);

        return { wrapper, select };
      }

      const filterHeading = document.createElement('h4');
      filterHeading.textContent = '기록 필터';
      root.appendChild(filterHeading);

      const filters = document.createElement('div');
      filters.setAttribute('aria-label', '기록 필터');
      root.appendChild(filters);

      const kinds = [...new Set(events.map(event => event.kind))];

      const apps = [...new Set(
        events
          .map(event => event.appId)
          .filter(appId => appId != null)
          .map(String)
      )];

      const hasMissingApp = events.some(event => event.appId == null);

      const accesses = [...new Set(
        events.map(event => event.state?.access)
      )];

      const kindFilter = createSelect('기록 종류', [
        { value: 'all', label: '전체' },
        ...kinds.map(kind => ({
          value: String(kind),
          label: kindLabel(kind)
        }))
      ]);

      const appFilter = createSelect('업무 앱', [
        { value: 'all', label: '전체' },
        ...apps.map(appId => ({
          value: appId,
          label: appId
        })),
        ...(hasMissingApp
          ? [{ value: '__missing_app_id__', label: '앱 정보 없음' }]
          : [])
      ]);

      const accessFilter = createSelect('접속 상태', [
        { value: 'all', label: '전체' },
        ...accesses.map(access => ({
          value: String(access),
          label: `${accessLabel(access)} (${String(access)})`
        }))
      ]);

      filters.append(
        kindFilter.wrapper,
        appFilter.wrapper,
        accessFilter.wrapper
      );

      const count = document.createElement('p');
      count.setAttribute('aria-live', 'polite');
      root.appendChild(count);

      const listHeading = document.createElement('h4');
      listHeading.textContent = '기록 목록';
      root.appendChild(listHeading);

      const list = document.createElement('ul');
      list.setAttribute('aria-label', '보안 기록 목록');
      root.appendChild(list);

      const detailHeading = document.createElement('h4');
      detailHeading.textContent = '기록 상세';
      root.appendChild(detailHeading);

      const detail = document.createElement('section');
      detail.setAttribute('aria-label', '선택한 기록 상세');
      detail.setAttribute('data-student-event-detail', '');
      root.appendChild(detail);

      let selectedId = null;

      function addDetailLine(parent, label, value) {
        const paragraph = document.createElement('p');
        const strong = document.createElement('strong');

        strong.textContent = `${label}: `;
        paragraph.appendChild(strong);
        paragraph.appendChild(document.createTextNode(String(value)));

        parent.appendChild(paragraph);
      }

      function addEntryList(parent, title, entries) {
        const section = document.createElement('div');

        const heading = document.createElement('h5');
        heading.textContent = title;
        section.appendChild(heading);

        if (!Array.isArray(entries) || entries.length === 0) {
          const empty = document.createElement('p');
          empty.textContent = '없음';
          section.appendChild(empty);
        } else {
          const entryList = document.createElement('ul');

          for (const entry of entries) {
            const item = document.createElement('li');
            item.textContent = `${entry.id}: ${entry.text}`;
            entryList.appendChild(item);
          }

          section.appendChild(entryList);
        }

        parent.appendChild(section);
      }

      function renderDetail(event) {
        detail.replaceChildren();

        if (!event) {
          detail.setAttribute('data-student-event-detail', '');

          const message = document.createElement('p');
          message.textContent = '목록에서 상세 버튼을 선택해 주세요.';
          detail.appendChild(message);
          return;
        }

        detail.setAttribute('data-student-event-detail', event.id);

        addDetailLine(detail, '기록 ID', event.id);
        addDetailLine(
          detail,
          '기록 종류',
          `${kindLabel(event.kind)} (${event.kind})`
        );
        addDetailLine(
          detail,
          '기록 시각',
          formatTime(event.at)
        );
        addDetailLine(
          detail,
          '업무 앱 ID',
          event.appId == null ? '정보 없음' : event.appId
        );
        addDetailLine(detail, '요약', event.summary);

        addEntryList(detail, '근거', event.evidence);
        addEntryList(detail, '규칙', event.rules);

        const stateHeading = document.createElement('h5');
        stateHeading.textContent = '상태 정보';
        detail.appendChild(stateHeading);

        const access = event.state?.access;
        const session = event.state?.session;
        const device = event.state?.device;

        addDetailLine(
          detail,
          '접속 상태',
          `${String(access)} · ${accessLabel(access)}`
        );
        addDetailLine(
          detail,
          '세션 상태',
          `${String(session)} · ${sessionLabel(session)}`
        );
        addDetailLine(
          detail,
          '기기 상태',
          `${String(device)} · ${deviceLabel(device)}`
        );
      }

      function renderList() {
        const filtered = events.filter(event => {
          const kindMatches =
            kindFilter.select.value === 'all' ||
            String(event.kind) === kindFilter.select.value;

          const appMatches =
            appFilter.select.value === 'all' ||
            (
              appFilter.select.value === '__missing_app_id__'
                ? event.appId == null
                : String(event.appId ?? '') === appFilter.select.value
            );

          const accessMatches =
            accessFilter.select.value === 'all' ||
            String(event.state?.access) === accessFilter.select.value;

          return kindMatches && appMatches && accessMatches;
        });

        count.textContent =
          `표시 ${filtered.length}건 / 전체 ${events.length}건`;

        list.replaceChildren();

        const selectedStillVisible = filtered.some(
          event => event.id === selectedId
        );

        if (!selectedStillVisible) {
          selectedId = null;
          renderDetail(null);
        }

        if (filtered.length === 0) {
          const empty = document.createElement('li');
          empty.textContent = '선택한 조건에 맞는 기록이 없습니다.';
          list.appendChild(empty);
          return;
        }

        for (const event of filtered) {
          const item = document.createElement('li');
          item.setAttribute('data-student-event-id', event.id);

          // 목록에 기록 ID를 실제 텍스트로 표시한다.
          const eventId = document.createElement('p');
          eventId.textContent = `기록 ID: ${event.id}`;
          item.appendChild(eventId);

          const title = document.createElement('p');
          title.textContent = event.summary;
          item.appendChild(title);

          const information = document.createElement('p');
          information.textContent =
            `${formatTime(event.at)} · ${kindLabel(event.kind)} · 앱 ${event.appId ?? '정보 없음'} · 접속 ${accessLabel(event.state?.access)}`;
          item.appendChild(information);

          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = '상세';
          button.setAttribute('aria-label', `${event.id} 상세`);

          button.addEventListener('click', () => {
            selectedId = event.id;
            renderDetail(event);
          });

          item.appendChild(button);
          list.appendChild(item);
        }
      }

      kindFilter.select.addEventListener('change', renderList);
      appFilter.select.addEventListener('change', renderList);
      accessFilter.select.addEventListener('change', renderList);

      renderDetail(null);
      renderList();

      return root;
    },

    renderStatus() {
      return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.';
    },

    renderVulnerabilities() {
      return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.';
    },

    renderAiConnection() {
      return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.';
    },

    renderExplanation() {
      return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.';
    },

    renderAction() {
      return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.';
    },
  };
}
