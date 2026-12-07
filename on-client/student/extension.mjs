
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

      resourceMessage(me, '로그인 사용자', userLabel);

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

      resourceMessage(devices, '현재 기기', deviceValue);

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

      resourceMessage(sessions, '로그인 세션', sessionValue);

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

        addMessage(
          '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.'
        );

        return root;
      }

      if (status !== 'ok' || !Array.isArray(data)) {
        addMessage('기록 데이터를 확인할 수 없습니다.');
        addMessage('확인 불가(unknown)');
        return root;
      }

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

        if (Number.isNaN(parsed.getTime())) return value;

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
        addDetailLine(detail, '기록 시각', formatTime(event.at));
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

        const supportedActions = event.supportedActions;

        if (Array.isArray(supportedActions) && supportedActions.length > 0) {
          const actionHeading = document.createElement('h5');
          actionHeading.textContent = '조치 지원 상태';
          detail.appendChild(actionHeading);

          for (const actionValue of supportedActions) {
            const action = typeof actionValue === 'string'
              ? actionValue
              : actionValue?.action;

            if (typeof action !== 'string' || !action) continue;

            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = `${action} 미지원`;
            button.disabled = true;
            button.setAttribute('aria-label', `${action} 미지원`);
            detail.appendChild(button);

            const explanation = document.createElement('p');
            explanation.textContent =
              '조치 실행 연결은 준비 중입니다. 이 화면에서는 조치를 실행하지 않습니다.';
            detail.appendChild(explanation);
          }
        }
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

    renderStatus({ devices, sessions, notifications, diagnostics, mode } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '기기·세션·알림·진단 정보');

      const heading = document.createElement('h3');
      heading.textContent = '알림 및 연결 진단';
      root.appendChild(heading);

      function addMessage(parent, message) {
        const paragraph = document.createElement('p');
        paragraph.textContent = message;
        parent.appendChild(paragraph);
      }

      function addLine(parent, label, value) {
        const paragraph = document.createElement('p');
        const strong = document.createElement('strong');

        strong.textContent = `${label}: `;
        paragraph.appendChild(strong);
        paragraph.appendChild(document.createTextNode(String(value)));

        parent.appendChild(paragraph);
      }

      function renderResource(parent, label, resource, type) {
        const section = document.createElement('section');

        const title = document.createElement('h4');
        title.textContent = label;
        section.appendChild(title);

        if (resource?.status === 'loading') {
          addMessage(section, '불러오는 중');
          parent.appendChild(section);
          return;
        }

        if (resource?.status === 'error') {
          addMessage(section, `${label} 조회 실패`);

          if (resource.error?.code === 'TIMEOUT') {
            addMessage(section, '요청 시간이 초과됐습니다(TIMEOUT).');
          }

          if (typeof resource.error?.message === 'string') {
            addMessage(section, resource.error.message);
          }

          addMessage(
            section,
            '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.'
          );

          parent.appendChild(section);
          return;
        }

        if (resource?.status !== 'ok' || !Array.isArray(resource.data)) {
          addMessage(section, '상태를 확인할 수 없습니다(unknown).');
          parent.appendChild(section);
          return;
        }

        if (resource.data.length === 0) {
          addMessage(
            section,
            type === 'devices'
              ? '등록된 기기가 없음'
              : '현재 연결 없음'
          );
          parent.appendChild(section);
          return;
        }

        const list = document.createElement('ul');

        for (const item of resource.data) {
          const entry = document.createElement('li');

          if (type === 'devices') {
            const labelValue = item?.label ?? item?.id ?? '이름 정보 없음';
            const statusValue = item?.status ?? 'unknown';

            entry.textContent =
              `${String(labelValue)} · 상태: ${String(statusValue)}`;
          } else {
            const idValue = item?.id ?? '세션 ID 정보 없음';
            const statusValue = item?.status ?? 'unknown';

            entry.textContent =
              `${String(idValue)} · 상태: ${String(statusValue)}`;
          }

          list.appendChild(entry);
        }

        section.appendChild(list);
        parent.appendChild(section);
      }

      const modeLine = document.createElement('p');
      modeLine.textContent = `연결 모드: ${mode ?? '확인 불가'}`;
      root.appendChild(modeLine);

      renderResource(root, '등록 기기', devices, 'devices');
      renderResource(root, '현재 세션', sessions, 'sessions');

      addMessage(
        root,
        '세션 정보는 현재 확인된 연결 1건의 범위입니다. 과거 세션 전체 목록이 아닙니다.'
      );

      const notificationSection = document.createElement('section');
      const notificationHeading = document.createElement('h4');
      notificationHeading.textContent = '주의 알림';
      notificationSection.appendChild(notificationHeading);

      if (!Array.isArray(notifications)) {
        addMessage(
          notificationSection,
          '알림 정보를 확인할 수 없습니다(unknown).'
        );
      } else if (notifications.length === 0) {
        addMessage(
          notificationSection,
          '주의할 알림이 없습니다'
        );
      } else {
        const notificationList = document.createElement('ul');

        for (const notification of notifications) {
          const item = document.createElement('li');

          const resource = notification?.resource ?? '정보 없음';
          const code = notification?.code ?? 'unknown';
          const message = notification?.message ?? '내용 없음';

          item.textContent =
            `${String(resource)} · ${String(code)} · ${String(message)}`;

          notificationList.appendChild(item);
        }

        notificationSection.appendChild(notificationList);
      }

      root.appendChild(notificationSection);

      const diagnosticsSection = document.createElement('section');
      const diagnosticsHeading = document.createElement('h4');
      diagnosticsHeading.textContent = '연결 진단 정보';
      diagnosticsSection.appendChild(diagnosticsHeading);

      const allowedDiagnostics = {};

      if (diagnostics?.status === 'loading') {
        addMessage(diagnosticsSection, '진단 정보를 불러오는 중');
      } else if (diagnostics?.status === 'error') {
        addMessage(diagnosticsSection, '진단 정보 조회 실패');

        if (diagnostics.error?.code === 'TIMEOUT') {
          addMessage(diagnosticsSection, '요청 시간이 초과됐습니다(TIMEOUT).');
        }

        if (typeof diagnostics.error?.message === 'string') {
          addMessage(diagnosticsSection, diagnostics.error.message);
        }

        addMessage(
          diagnosticsSection,
          '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.'
        );
      } else if (
        diagnostics?.status === 'ok' &&
        diagnostics.data &&
        typeof diagnostics.data === 'object'
      ) {
        const source = diagnostics.data;
        const engine = source.engine && typeof source.engine === 'object'
          ? source.engine
          : {};

        const allowedFields = [
          ['requestId', source.requestId],
          ['component', source.component],
          ['version', source.version],
          ['checkedAt', source.checkedAt],
          ['engine.mode', engine.mode],
          ['engine.code', engine.code]
        ];

        for (const [key, value] of allowedFields) {
          if (
            typeof value === 'string' ||
            typeof value === 'number' ||
            typeof value === 'boolean'
          ) {
            allowedDiagnostics[key] = value;
            addLine(diagnosticsSection, key, value);
          }
        }

        if (Object.keys(allowedDiagnostics).length === 0) {
          addMessage(
            diagnosticsSection,
            '표시할 수 있는 진단 항목이 없습니다.'
          );
        }
      } else {
        addMessage(
          diagnosticsSection,
          '진단 상태를 확인할 수 없습니다(unknown).'
        );
      }

      addMessage(
        diagnosticsSection,
        '도움정보에는 허용된 진단 항목만 포함됩니다. 복사한 정보는 사용자가 도움을 요청할 때 확인할 수 있도록 준비됩니다.'
      );

      const copyStatus = document.createElement('p');
      copyStatus.setAttribute('aria-live', 'polite');
      diagnosticsSection.appendChild(copyStatus);

      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.textContent = '도움정보 복사';
      copyButton.disabled =
        diagnostics?.status !== 'ok' ||
        Object.keys(allowedDiagnostics).length === 0;

      copyButton.addEventListener('click', async () => {
        if (
          diagnostics?.status !== 'ok' ||
          Object.keys(allowedDiagnostics).length === 0
        ) {
          copyStatus.textContent = '복사할 수 있는 진단 정보가 없습니다.';
          return;
        }

        try {
          await navigator.clipboard.writeText(
            JSON.stringify(allowedDiagnostics, null, 2)
          );
          copyStatus.textContent =
            '허용된 진단 정보만 클립보드에 복사했습니다.';
        } catch {
          copyStatus.textContent =
            '클립보드 복사에 실패했습니다. 브라우저 권한과 보안 연결 상태를 확인하세요.';
        }
      });

      diagnosticsSection.appendChild(copyButton);
      root.appendChild(diagnosticsSection);

      return root;
    },

    renderVulnerabilities() {
      return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.';
    },

    renderAiConnection({
      status,
      mode,
      data,
      error,
      checkedAt,
      explanationAccepted
    } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', 'AI 연결 상태');

      const heading = document.createElement('h3');
      heading.textContent = 'AI 연결 상태';
      root.appendChild(heading);

      function addLine(label, value) {
        const line = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        line.appendChild(strong);
        line.appendChild(document.createTextNode(String(value)));
        root.appendChild(line);
      }

      if (status === 'idle') {
        addLine('상태', 'AI 연결 점검 전');
        addLine(
          '안내',
          'AI 계정 연결과 앱 이용 권한을 확인한 뒤 위쪽 점검 버튼을 직접 눌러 주세요.'
        );
        return root;
      }

      if (status === 'loading') {
        addLine('상태', 'AI 연결 점검 중');
        addLine(
          '안내',
          '현재 로그인으로 AI 모델 응답을 확인하고 있습니다. 자동으로 다시 요청하지 않습니다.'
        );
        return root;
      }

      if (status === 'error') {
        const code = typeof error?.code === 'string'
          ? error.code
          : 'AI_REQUEST_UNVERIFIED';

        const message = typeof error?.message === 'string'
          ? error.message
          : 'AI 연결 상태를 확인할 수 없습니다.';

        addLine('상태', 'AI 연결 점검 실패');
        addLine('오류 코드', code);
        addLine('오류 내용', message);

        let guidance =
          '계정 연결과 이용 권한을 확인하세요. 필요하면 위쪽 점검 버튼을 직접 눌러 다시 확인하세요.';

        if (
          code === 'ON_AI_PROVISIONING_PENDING' ||
          code === 'ON_AI_AUTHORIZATION_CHANGED'
        ) {
          guidance =
            '학생 앱 이용 권한 발급 또는 연결을 준비 중일 수 있습니다. 담당자에게 계정 연결과 앱 이용 권한을 확인해 달라고 요청하세요.';
        } else if (
          code === 'WB_CLCO_AUTH_REQUIRED' ||
          code === 'WB_CLCO_ACCESS_BLOCKED'
        ) {
          guidance =
            '계정 인증 또는 앱 이용 권한을 확인하세요. 필요한 경우 담당자에게 확인을 요청하세요.';
        } else if (
          code === 'WB_CLCO_COHORT_BUDGET_EXHAUSTED' ||
          code === 'WB_CLCO_LIMIT_REACHED'
        ) {
          guidance =
            '교육 과정의 AI 사용량 또는 이용 한도에 도달했습니다. 담당자에게 확인을 요청하세요.';
        } else if (code === 'WB_CLCO_SESSION_CLOSED') {
          guidance = '현재 AI 이용 시간이 아닙니다. 정해진 이용 시간을 확인하세요.';
        } else if (
          code === 'WB_CLCO_RATE_LIMITED' ||
          code === 'WB_CLCO_TIMEOUT' ||
          code === 'REQUEST_TIMEOUT' ||
          code === 'ENGINE_TIMEOUT' ||
          code === 'TIMEOUT' ||
          code === 'WB_CLCO_NETWORK_ERROR' ||
          code === 'WB_CLCO_SERVER_UNAVAILABLE'
        ) {
          guidance =
            '일시적인 제한 또는 통신 문제일 수 있습니다. 잠시 기다린 뒤 직접 다시 점검하세요.';
        } else if (
          code === 'WB_CLCO_CANCELLED' ||
          code === 'CANCELLED' ||
          code === 'REQUEST_CANCELLED'
        ) {
          guidance =
            '점검이 취소되었습니다. 이전 결과는 현재 연결 상태를 나타내지 않습니다. 필요하면 직접 다시 점검하세요.';
        } else if (
          code === 'MODEL_NOT_CONFIGURED' ||
          code === 'ON_AI_MODEL_LIST_EMPTY'
        ) {
          guidance =
            '사용 가능한 AI 모델이 설정되지 않았습니다. 담당자에게 허용된 모델 설정을 확인해 달라고 요청하세요.';
        }

        addLine('다음 안내', guidance);
        addLine('재시도', '자동 재시도하지 않습니다. 위쪽 버튼을 직접 눌러 주세요.');
        return root;
      }

      if (status !== 'ok' || !data || typeof data !== 'object') {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', '검증된 AI 연결 점검 결과가 없습니다.');
        return root;
      }

      if (data.transportChecked !== true) {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', '전송 점검이 확인되지 않았습니다.');
        return root;
      }

      if (
        data.audienceAuthorization !== 'test' &&
        data.audienceAuthorization !== 'verified'
      ) {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', '앱 이용 권한 확인 결과를 검증할 수 없습니다.');
        return root;
      }

      if (
        !Number.isInteger(data.modelCount) ||
        data.modelCount < 0 ||
        data.modelCount > 10000
      ) {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', '모델 응답 개수를 확인할 수 없습니다.');
        return root;
      }

      addLine('상태', 'AI 연결 점검 성공');
      addLine(
        '점검 종류',
        data.audienceAuthorization === 'test'
          ? '시험 연결 점검(test)'
          : '앱 권한 확인 후 점검(verified)'
      );
      addLine('모델 응답 수', data.modelCount);
      addLine(
        '확인 시각',
        typeof checkedAt === 'string' && checkedAt
          ? checkedAt
          : '확인 시각 정보 없음'
      );
      addLine('실행 모드', typeof mode === 'string' ? mode : '확인 불가');
      addLine('사건 설명', '아직 실행하지 않았습니다.');
      addLine(
        '안내',
        '모델 응답 점검 성공은 실제 보안 사건 설명 실행을 의미하지 않습니다.'
      );

      if (explanationAccepted !== false) {
        addLine('주의', '사건 설명 실행 여부를 확인할 수 없습니다.');
      }

      return root;
    },

    renderExplanation({ event, explanation, checkedAt } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '보안 사건 AI 설명');

      const heading = document.createElement('h3');
      heading.textContent = '보안 사건 AI 설명';
      root.appendChild(heading);

      function addLine(label, value) {
        const line = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = `${label}: `;
        line.appendChild(strong);
        line.appendChild(document.createTextNode(String(value)));
        root.appendChild(line);
      }

      if (!explanation || typeof explanation !== 'object') {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', 'AI 설명 결과가 전달되지 않았습니다.');
        return root;
      }

      if (explanation.status === 'loading') {
        addLine('상태', 'AI 사건 설명을 요청하는 중입니다.');
        return root;
      }

      if (explanation.status === 'error') {
        const code = typeof explanation.error?.code === 'string'
          ? explanation.error.code
          : 'AI_REQUEST_UNVERIFIED';

        const message = typeof explanation.error?.message === 'string'
          ? explanation.error.message
          : 'AI 설명 결과를 확인할 수 없습니다.';

        addLine('상태', 'AI 사건 설명 실패');
        addLine('오류 코드', code);
        addLine('오류 내용', message);
        addLine('기록 상태', '기존 보안 기록은 그대로 유지됩니다.');
        return root;
      }

      if (
        explanation.status !== 'ok' ||
        !event ||
        typeof event.id !== 'string' ||
        !explanation.data ||
        typeof explanation.data.summary !== 'string'
      ) {
        addLine('상태', '확인 불가(unknown)');
        addLine('안내', '사건 ID 또는 설명 결과를 검증할 수 없습니다.');
        addLine('기록 상태', '기존 보안 기록은 그대로 유지됩니다.');
        return root;
      }

      root.setAttribute('data-student-explanation-event', event.id);

      addLine('상태', 'AI 사건 설명 완료');
      addLine('사건 ID', event.id);
      addLine('AI 설명 요약', explanation.data.summary);
      addLine(
        '확인 시각',
        typeof checkedAt === 'string' && checkedAt
          ? checkedAt
          : '확인 시각 정보 없음'
      );
      addLine(
        '주의',
        'AI 설명은 참고용입니다. 원본 사건 기록과 근거를 기준으로 판단하세요.'
      );
      addLine(
        '조치',
        'AI 설명은 보안 조치를 자동으로 실행하지 않습니다.'
      );

      return root;
    },

    renderAction() {
      return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.';
    },
  };
}
