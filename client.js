window.__ModuleLoader__.load({
  id: 'dsh-private-kb',
  factory: function (require) {
    var React = require('react')
    var h = React.createElement
    var useState = React.useState
    var useEffect = React.useEffect
    var useMemo = React.useMemo
    var useRef = React.useRef

    var API = '/api/private-kb'
    var PAGE_LIMIT = 100
    var DEFAULT_KB_NAME = '私人知识库'
    var DEFAULT_STRENGTH = 35

    var CSS = [
      '.pk-root { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; font-size: 13px; line-height: 1.5; color: var(--text-primary, #e6e8ec); padding: 16px 20px; box-sizing: border-box; }',
      '.pk-root *, .pk-root *::before, .pk-root *::after { box-sizing: border-box; }',
      '.pk-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }',
      '.pk-title-wrap { min-width: 0; }',
      '.pk-title { margin: 0; font-size: 16px; font-weight: 600; color: var(--text-primary, #f2f4f8); }',
      '.pk-stats { margin-top: 4px; font-size: 12px; color: var(--text-secondary, #9aa4b2); }',
      '.pk-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 12px; }',
      '.pk-tabs { display: inline-flex; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 6px; padding: 2px; gap: 2px; }',
      '.pk-tab { border: none; background: transparent; color: var(--text-secondary, #a8b0bd); font-size: 13px; padding: 5px 12px; border-radius: 4px; cursor: pointer; transition: background 0.15s, color 0.15s; }',
      '.pk-tab:hover { color: var(--text-primary, #f2f4f8); }',
      '.pk-tab-active { background: rgba(99, 152, 255, 0.22); color: #dce8ff; font-weight: 600; }',
      '.pk-tab-active-yellow { background: rgba(245, 189, 65, 0.22); color: #ffe3a3; font-weight: 600; }',
      '.pk-search-wrap { flex: 1; min-width: 180px; max-width: 340px; position: relative; }',
      '.pk-input, .pk-select, .pk-textarea { width: 100%; background: rgba(0, 0, 0, 0.24); border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 6px; color: var(--text-primary, #e6e8ec); font-family: inherit; font-size: 13px; padding: 6px 9px; outline: none; transition: border-color 0.15s; }',
      '.pk-input:focus, .pk-select:focus, .pk-textarea:focus { border-color: rgba(110, 168, 254, 0.75); }',
      '.pk-select option { background: #1e222b; color: #e6e8ec; }',
      '.pk-textarea { resize: vertical; min-height: 72px; line-height: 1.5; }',
      '.pk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(255, 255, 255, 0.06); color: var(--text-primary, #e6e8ec); font-family: inherit; font-size: 13px; padding: 5px 12px; border-radius: 6px; cursor: pointer; transition: background 0.15s, border-color 0.15s; }',
      '.pk-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.12); }',
      '.pk-btn:disabled { opacity: 0.5; cursor: not-allowed; }',
      '.pk-btn-primary { background: #3b76e1; border-color: #4d86ec; color: #ffffff; font-weight: 500; }',
      '.pk-btn-primary:hover:not(:disabled) { background: #4a84ec; }',
      '.pk-btn-danger { background: rgba(229, 72, 77, 0.16); border-color: rgba(229, 72, 77, 0.45); color: #ff9497; }',
      '.pk-btn-danger:hover:not(:disabled) { background: rgba(229, 72, 77, 0.28); }',
      '.pk-notice { margin-bottom: 12px; padding: 8px 12px; border-radius: 6px; font-size: 12px; border: 1px solid transparent; }',
      '.pk-notice-ok { background: rgba(46, 160, 67, 0.16); border-color: rgba(46, 160, 67, 0.4); color: #8be29b; }',
      '.pk-notice-err { background: rgba(229, 72, 77, 0.16); border-color: rgba(229, 72, 77, 0.4); color: #ff9b9e; }',
      '.pk-create-box { margin-bottom: 12px; border: 1px solid rgba(110, 168, 254, 0.4); border-radius: 8px; background: rgba(255, 255, 255, 0.03); overflow: hidden; }',
      '.pk-create-head { padding: 8px 12px; font-weight: 600; font-size: 13px; background: rgba(99, 152, 255, 0.12); border-bottom: 1px solid rgba(255, 255, 255, 0.08); }',
      '.pk-list { display: flex; flex-direction: column; gap: 6px; }',
      '.pk-item { border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; background: rgba(255, 255, 255, 0.025); overflow: hidden; }',
      '.pk-item-expanded { border-color: rgba(110, 168, 254, 0.45); background: rgba(255, 255, 255, 0.04); }',
      '.pk-item-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 12px; cursor: pointer; user-select: none; }',
      '.pk-item-row:hover { background: rgba(255, 255, 255, 0.04); }',
      '.pk-item-main { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }',
      '.pk-item-name { font-weight: 600; color: var(--text-primary, #f2f4f8); word-break: break-word; }',
      '.pk-item-cat { font-size: 12px; color: var(--text-secondary, #9aa4b2); }',
      '.pk-badge { display: inline-block; font-size: 11px; line-height: 1.4; padding: 1px 6px; border-radius: 4px; border: 1px solid transparent; }',
      '.pk-badge-term { background: rgba(99, 152, 255, 0.16); border-color: rgba(99, 152, 255, 0.35); color: #9ec1ff; }',
      '.pk-badge-style { background: rgba(163, 113, 247, 0.16); border-color: rgba(163, 113, 247, 0.35); color: #cbb2ff; }',
      '.pk-badge-taboo { background: rgba(240, 136, 62, 0.16); border-color: rgba(240, 136, 62, 0.38); color: #ffb984; }',
      '.pk-badge-flag { background: rgba(255, 255, 255, 0.08); border-color: rgba(255, 255, 255, 0.18); color: #b8c2d0; }',
      '.pk-caret { font-size: 11px; color: var(--text-secondary, #8b949e); flex-shrink: 0; }',
      '.pk-form { padding: 12px; border-top: 1px solid rgba(255, 255, 255, 0.08); display: flex; flex-direction: column; gap: 10px; }',
      '.pk-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }',
      '.pk-field { display: flex; flex-direction: column; gap: 4px; }',
      '.pk-label { font-size: 12px; color: var(--text-secondary, #a8b0bd); }',
      '.pk-form-flags { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }',
      '.pk-form-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 4px; }',
      '.pk-form-actions-left, .pk-form-actions-right { display: flex; align-items: center; gap: 8px; }',
      '.pk-empty { padding: 28px 12px; text-align: center; color: var(--text-secondary, #8b949e); border: 1px dashed rgba(255, 255, 255, 0.12); border-radius: 8px; }',
      '.pk-pager { display: flex; align-items: center; justify-content: space-between; margin-top: 12px; font-size: 12px; color: var(--text-secondary, #9aa4b2); }',
      '.pk-pager-btns { display: flex; gap: 6px; }',
      '.pk-config { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 20px; padding: 10px 12px; margin-bottom: 12px; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; background: rgba(255, 255, 255, 0.03); }',
      '.pk-config-item { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; }',
      '.pk-config-toggle { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; user-select: none; color: var(--text-primary, #e6e8ec); }',
      '.pk-config-toggle input[type="checkbox"] { margin: 0; width: 14px; height: 14px; accent-color: #4d86ec; cursor: pointer; }',
      '.pk-config-hint { font-size: 12px; color: var(--text-secondary, #8b949e); }',
      '.pk-config-slider-wrap { display: inline-flex; align-items: center; gap: 8px; }',
      '.pk-config-range { width: 120px; accent-color: #4d86ec; cursor: pointer; }',
      '.pk-config-strength { font-size: 12px; color: var(--text-secondary, #b8c2d0); min-width: 82px; font-variant-numeric: tabular-nums; }',
      '.pk-config-tier { display: inline-block; margin-left: 4px; padding: 1px 6px; border-radius: 4px; font-size: 11px; background: rgba(99, 152, 255, 0.16); color: #9ec1ff; }',
      '.pk-config-name-input { width: 132px; padding: 3px 8px; font-size: 12px; }',
      '.pk-subtabs { display: flex; align-items: center; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }',
      '.pk-subtab { border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(255, 255, 255, 0.03); color: var(--text-secondary, #a8b0bd); font-family: inherit; font-size: 12px; padding: 4px 10px; border-radius: 5px; cursor: pointer; transition: background 0.15s, border-color 0.15s, color 0.15s; }',
      '.pk-subtab:hover { background: rgba(255, 255, 255, 0.08); color: var(--text-primary, #f2f4f8); }',
      '.pk-subtab-active { background: rgba(99, 152, 255, 0.2); border-color: rgba(110, 168, 254, 0.5); color: #e2ecff; font-weight: 600; }',
      '.pk-subtab-count { margin-left: 5px; opacity: 0.78; font-variant-numeric: tabular-nums; }'
    ].join('\n')

    var TYPE_TABS = [
      { key: 'all', label: '全部' },
      { key: 'term', label: '术语' },
      { key: 'style', label: '风格' },
      { key: 'taboo', label: '禁忌' },
    ]

    var TYPE_LABELS = {
      term: '术语',
      style: '风格',
      taboo: '禁忌',
    }

    function makeEmptyTypeCounts() {
      return { term: 0, style: 0, taboo: 0 }
    }

    function getStrengthTier(strength) {
      var n = Number(strength) || 0
      if (n <= 0) return '关闭'
      if (n <= 20) return '只提一句'
      if (n <= 50) return '正常'
      if (n <= 80) return '详细'
      return '全量'
    }

    function makeEmptyForm(zone, type) {
      return {
        zone: zone === 'yellow' ? 'yellow' : 'normal',
        name: '',
        aliases: '',
        type: type === 'style' || type === 'taboo' ? type : 'term',
        category: '',
        tags: '',
        content: '',
        examples: '',
        note: '',
        noAutoInject: false,
        alwaysInject: false,
      }
    }

    function entryToForm(entry, fallbackZone) {
      return {
        zone: entry.zone || fallbackZone || 'normal',
        name: entry.name || '',
        aliases: Array.isArray(entry.aliases) ? entry.aliases.join(', ') : '',
        type: entry.type || 'term',
        category: entry.category || '',
        tags: Array.isArray(entry.tags) ? entry.tags.join(', ') : '',
        content: entry.content || '',
        examples: Array.isArray(entry.examples) ? entry.examples.join('\n') : '',
        note: entry.note || '',
        noAutoInject: Boolean(entry.noAutoInject),
        alwaysInject: Boolean(entry.alwaysInject),
      }
    }

    function splitComma(text) {
      return String(text || '')
        .split(/[,，]/)
        .map(function (s) { return s.trim() })
        .filter(function (s) { return s.length > 0 })
    }

    function splitLines(text) {
      return String(text || '')
        .split(/\r?\n/)
        .map(function (s) { return s.trim() })
        .filter(function (s) { return s.length > 0 })
    }

    function getBadgeClass(type) {
      if (type === 'style') return 'pk-badge pk-badge-style'
      if (type === 'taboo') return 'pk-badge pk-badge-taboo'
      return 'pk-badge pk-badge-term'
    }

    function requestJson(url, options) {
      return fetch(url, options).then(function (res) {
        return res.json().catch(function () {
          return { ok: false, error: '响应解析失败 (HTTP ' + res.status + ')' }
        }).then(function (data) {
          if (!res.ok && data && data.ok !== false) {
            return { ok: false, error: 'HTTP ' + res.status }
          }
          return data
        })
      })
    }

    function Section() {
      var statsState = useState({
        normal: 0,
        yellow: 0,
        categories: { normal: {}, yellow: {} },
        byType: { normal: makeEmptyTypeCounts(), yellow: makeEmptyTypeCounts() },
      })
      var stats = statsState[0]
      var setStats = statsState[1]

      var zoneState = useState('normal')
      var zone = zoneState[0]
      var setZone = zoneState[1]

      var activeTypeState = useState('all')
      var activeType = activeTypeState[0]
      var setActiveType = activeTypeState[1]

      var configState = useState({
        kbName: DEFAULT_KB_NAME,
        autoInject: true,
        injectStrength: DEFAULT_STRENGTH,
        yellowMode: false,
        yellowAutoInject: false,
      })
      var config = configState[0]
      var setConfig = configState[1]

      var configSaveTimerRef = useRef(null)
      var configSeqRef = useRef(0)
      var pendingConfigPatchRef = useRef({})

      var queryState = useState('')
      var query = queryState[0]
      var setQuery = queryState[1]

      var debouncedState = useState('')
      var debouncedQuery = debouncedState[0]
      var setDebouncedQuery = debouncedState[1]

      var offsetState = useState(0)
      var offset = offsetState[0]
      var setOffset = offsetState[1]

      var itemsState = useState([])
      var items = itemsState[0]
      var setItems = itemsState[1]

      var totalState = useState(0)
      var total = totalState[0]
      var setTotal = totalState[1]

      var loadingState = useState(false)
      var loading = loadingState[0]
      var setLoading = loadingState[1]

      var savingState = useState(false)
      var saving = savingState[0]
      var setSaving = savingState[1]

      var modeState = useState('idle')
      var mode = modeState[0]
      var setMode = modeState[1]

      var expandedState = useState(null)
      var expandedKey = expandedState[0]
      var setExpandedKey = expandedState[1]

      var originalNameState = useState('')
      var originalName = originalNameState[0]
      var setOriginalName = originalNameState[1]

      var originalTypeState = useState('')
      var originalType = originalTypeState[0]
      var setOriginalType = originalTypeState[1]

      var formState = useState(function () { return makeEmptyForm('normal') })
      var form = formState[0]
      var setForm = formState[1]

      var confirmDelState = useState(false)
      var confirmDelete = confirmDelState[0]
      var setConfirmDelete = confirmDelState[1]

      var noticeState = useState(null)
      var notice = noticeState[0]
      var setNotice = noticeState[1]

      var refreshTickState = useState(0)
      var refreshTick = refreshTickState[0]
      var setRefreshTick = refreshTickState[1]

      var noticeTimerRef = useRef(null)

      function showNotice(kind, text) {
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current)
        }
        setNotice({ kind: kind, text: text })
        noticeTimerRef.current = window.setTimeout(function () {
          setNotice(null)
          noticeTimerRef.current = null
        }, 2400)
      }

      useEffect(function () {
        return function () {
          if (noticeTimerRef.current !== null) {
            window.clearTimeout(noticeTimerRef.current)
          }
        }
      }, [])

      // ---- 配置：名称 / 自动注入 / 注入强度 / 情色模式 ----
      useEffect(function () {
        var cancelled = false
        var seq = ++configSeqRef.current
        requestJson(API + '/config', { method: 'GET' }).then(function (data) {
          if (cancelled || seq !== configSeqRef.current || !data || !data.ok) return
          setConfig({
            kbName: typeof data.kbName === 'string' && data.kbName.trim() ? data.kbName.trim() : DEFAULT_KB_NAME,
            autoInject: typeof data.autoInject === 'boolean' ? data.autoInject : true,
            injectStrength: typeof data.injectStrength === 'number' ? data.injectStrength : DEFAULT_STRENGTH,
            yellowAutoInject: data.yellowAutoInject === true,
            yellowMode: typeof data.yellowMode === 'boolean' ? data.yellowMode : false,
          })
        }).catch(function () {})

        return function () {
          cancelled = true
          if (configSaveTimerRef.current !== null) {
            window.clearTimeout(configSaveTimerRef.current)
            configSaveTimerRef.current = null
          }
        }
      }, [])

      function commitConfigPatch(patch) {
        var merged = Object.assign({}, pendingConfigPatchRef.current, patch)
        pendingConfigPatchRef.current = {}
        if (configSaveTimerRef.current !== null) {
          window.clearTimeout(configSaveTimerRef.current)
          configSaveTimerRef.current = null
        }

        var seq = ++configSeqRef.current
        requestJson(API + '/config', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(merged),
        }).then(function (data) {
          if (seq !== configSeqRef.current) return
          if (!data || !data.ok) {
            showNotice('err', (data && data.error) ? data.error : '保存配置失败')
            return
          }
          setConfig({
            kbName: typeof data.kbName === 'string' && data.kbName.trim() ? data.kbName.trim() : DEFAULT_KB_NAME,
            autoInject: typeof data.autoInject === 'boolean' ? data.autoInject : true,
            injectStrength: typeof data.injectStrength === 'number' ? data.injectStrength : DEFAULT_STRENGTH,
            yellowAutoInject: data.yellowAutoInject === true,
            yellowMode: typeof data.yellowMode === 'boolean' ? data.yellowMode : false,
          })
          showNotice('ok', '已保存')
        }).catch(function (err) {
          if (seq !== configSeqRef.current) return
          showNotice('err', '保存配置失败: ' + (err && err.message ? err.message : String(err)))
        })
      }

      function scheduleConfigPatch(patch, delayMs) {
        pendingConfigPatchRef.current = Object.assign({}, pendingConfigPatchRef.current, patch)
        if (configSaveTimerRef.current !== null) {
          window.clearTimeout(configSaveTimerRef.current)
        }
        configSaveTimerRef.current = window.setTimeout(function () {
          configSaveTimerRef.current = null
          commitConfigPatch({})
        }, delayMs)
      }

      function handleToggleConfig(field, checked) {
        var patch = {}
        patch[field] = Boolean(checked)
        setConfig(function (prev) {
          return Object.assign({}, prev, patch)
        })
        commitConfigPatch(patch)
      }

      function handleStrengthChange(rawVal) {
        var nextStrength = Math.min(100, Math.max(0, Math.round(Number(rawVal) || 0)))
        setConfig(function (prev) {
          return Object.assign({}, prev, { injectStrength: nextStrength })
        })
        scheduleConfigPatch({ injectStrength: nextStrength }, 150)
      }

      function handleKbNameChange(rawVal) {
        var nextName = String(rawVal || '')
        setConfig(function (prev) {
          return Object.assign({}, prev, { kbName: nextName })
        })
        scheduleConfigPatch({ kbName: nextName }, 400)
      }

      useEffect(function () {
        var timer = window.setTimeout(function () {
          setDebouncedQuery(query.trim())
          setOffset(0)
        }, 300)
        return function () { window.clearTimeout(timer) }
      }, [query])

      function fetchStats() {
        requestJson(API + '/stats', { method: 'GET' }).then(function (data) {
          if (data && data.ok) {
            var rawByType = data.byType || {}
            setStats({
              normal: typeof data.normal === 'number' ? data.normal : 0,
              yellow: typeof data.yellow === 'number' ? data.yellow : 0,
              categories: data.categories || { normal: {}, yellow: {} },
              byType: {
                normal: Object.assign(makeEmptyTypeCounts(), rawByType.normal || {}),
                yellow: Object.assign(makeEmptyTypeCounts(), rawByType.yellow || {}),
              },
            })
          }
        }).catch(function () {})
      }

      useEffect(function () {
        fetchStats()
      }, [refreshTick])

      useEffect(function () {
        var cancelled = false
        setLoading(true)
        var url =
          API +
          '/list?zone=' + encodeURIComponent(zone) +
          (activeType !== 'all' ? '&type=' + encodeURIComponent(activeType) : '') +
          '&q=' + encodeURIComponent(debouncedQuery) +
          '&limit=' + String(PAGE_LIMIT) +
          '&offset=' + String(offset)

        requestJson(url, { method: 'GET' }).then(function (data) {
          if (cancelled) return
          if (data && data.ok) {
            var nextItems = Array.isArray(data.items) ? data.items : []
            var nextTotal = typeof data.total === 'number' ? data.total : 0
            if (offset > 0 && nextItems.length === 0 && nextTotal > 0) {
              setOffset(Math.max(0, offset - PAGE_LIMIT))
              setLoading(false)
              return
            }
            setItems(nextItems)
            setTotal(nextTotal)
          } else {
            showNotice('err', (data && data.error) ? data.error : '加载列表失败')
          }
          setLoading(false)
        }).catch(function (err) {
          if (cancelled) return
          showNotice('err', '加载列表失败: ' + (err && err.message ? err.message : String(err)))
          setLoading(false)
        })

        return function () { cancelled = true }
      }, [zone, activeType, debouncedQuery, offset, refreshTick])

      var currentTypeCounts = (stats.byType && stats.byType[zone]) ? stats.byType[zone] : makeEmptyTypeCounts()
      var currentZoneTotal = zone === 'yellow' ? stats.yellow : stats.normal

      var statsText = useMemo(function () {
        var zoneLabel = zone === 'yellow' ? '黄色区' : '正常区'
        var zoneTotal = zone === 'yellow' ? stats.yellow : stats.normal
        var counts = (stats.byType && stats.byType[zone]) ? stats.byType[zone] : makeEmptyTypeCounts()
        return (
          zoneLabel + ' ' + zoneTotal + ' 条（术语 ' +
          counts.term + ' · 风格 ' + counts.style + ' · 禁忌 ' + counts.taboo + '）'
        )
      }, [zone, stats.normal, stats.yellow, stats.byType])

      function handleSwitchZone(nextZone) {
        if (nextZone === zone) return
        setZone(nextZone)
        setActiveType('all')
        setOffset(0)
        setMode('idle')
        setExpandedKey(null)
        setOriginalName('')
        setOriginalType('')
        setConfirmDelete(false)
      }

      function handleSwitchType(nextType) {
        if (nextType === activeType) return
        setActiveType(nextType)
        setOffset(0)
        setMode('idle')
        setExpandedKey(null)
        setOriginalName('')
        setOriginalType('')
        setConfirmDelete(false)
      }

      function handleStartCreate() {
        setMode('create')
        setExpandedKey(null)
        setOriginalName('')
        setOriginalType('')
        setForm(makeEmptyForm(zone, activeType))
        setConfirmDelete(false)
      }

      function handleToggleEntry(entry) {
        var entryZone = entry.zone || zone
        var key = entryZone + '::' + entry.name
        if (mode === 'edit' && expandedKey === key) {
          setMode('idle')
          setExpandedKey(null)
          setOriginalName('')
          setOriginalType('')
          setConfirmDelete(false)
          return
        }
        setMode('edit')
        setExpandedKey(key)
        setOriginalName(entry.name || '')
        setOriginalType(entry.type || 'term')
        setForm(entryToForm(entry, zone))
        setConfirmDelete(false)
      }

      function handleCancel() {
        setMode('idle')
        setExpandedKey(null)
        setOriginalName('')
        setOriginalType('')
        setConfirmDelete(false)
      }

      function updateField(field, value) {
        setForm(function (prev) {
          var next = Object.assign({}, prev)
          next[field] = value
          if (field === 'type' && value === 'term') {
            next.alwaysInject = false
          }
          return next
        })
      }

      function triggerRefresh() {
        setRefreshTick(function (n) { return n + 1 })
      }

      function handleSave(e) {
        e.preventDefault()
        if (saving) return

        var trimmedName = String(form.name || '').trim()
        if (!trimmedName) {
          showNotice('err', '请填写词条名称')
          return
        }

        var trimmedContent = String(form.content || '').trim()
        if (!trimmedContent) {
          showNotice('err', '请填写词条正文')
          return
        }

        var targetZone = form.zone || zone
        var nextType = form.type || 'term'
        var entryPayload = {
          zone: targetZone,
          name: trimmedName,
          aliases: splitComma(form.aliases),
          type: nextType,
          category: String(form.category || '').trim(),
          tags: splitComma(form.tags),
          content: trimmedContent,
          examples: splitLines(form.examples),
          note: String(form.note || '').trim(),
          noAutoInject: Boolean(form.noAutoInject),
          alwaysInject: (nextType === 'style' || nextType === 'taboo') ? Boolean(form.alwaysInject) : false,
        }

        var isRename = mode === 'edit' && originalName && originalName !== trimmedName
        var endpoint = isRename ? (API + '/rename') : (API + '/save')
        var reqBody = isRename
          ? { zone: targetZone, oldName: originalName, newName: trimmedName, entry: entryPayload }
          : { entry: entryPayload }

        setSaving(true)
        requestJson(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(reqBody),
        }).then(function (data) {
          if (!data || !data.ok) {
            showNotice('err', (data && data.error) ? data.error : '保存失败')
            setSaving(false)
            return
          }

          var movedTab =
            mode === 'edit' &&
            originalType &&
            nextType !== originalType &&
            activeType !== 'all' &&
            activeType !== nextType

          var msg = movedTab
            ? '已保存（已移至「' + (TYPE_LABELS[nextType] || nextType) + '」分区）'
            : isRename
              ? '已重命名并保存'
              : data.created
                ? '已新建词条'
                : '已保存修改'

          setSaving(false)
          setMode('idle')
          setExpandedKey(null)
          setOriginalName('')
          setOriginalType('')
          setConfirmDelete(false)
          showNotice('ok', msg)
          triggerRefresh()
        }).catch(function (err) {
          showNotice('err', '保存失败: ' + (err && err.message ? err.message : String(err)))
          setSaving(false)
        })
      }

      function handleDelete() {
        if (saving) return
        if (!confirmDelete) {
          setConfirmDelete(true)
          return
        }

        var targetZone = form.zone || zone
        var targetName = originalName || String(form.name || '').trim()
        if (!targetName) return

        setSaving(true)
        requestJson(API + '/delete', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ zone: targetZone, name: targetName }),
        }).then(function (data) {
          if (!data || !data.ok) {
            showNotice('err', (data && data.error) ? data.error : '删除失败')
            setSaving(false)
            return
          }
          setSaving(false)
          setMode('idle')
          setExpandedKey(null)
          setOriginalName('')
          setOriginalType('')
          setConfirmDelete(false)
          showNotice('ok', '已删除词条')
          triggerRefresh()
        }).catch(function (err) {
          showNotice('err', '删除失败: ' + (err && err.message ? err.message : String(err)))
          setSaving(false)
        })
      }

      function renderForm(isCreate) {
        var canAlwaysInject = form.type === 'style' || form.type === 'taboo'
        return h(
          'form',
          { className: 'pk-form', onSubmit: handleSave },
          h(
            'div',
            { className: 'pk-grid-2' },
            h(
              'label',
              { className: 'pk-field' },
              h('span', { className: 'pk-label' }, '名称 *'),
              h('input', {
                className: 'pk-input',
                type: 'text',
                value: form.name,
                placeholder: '输入词条名称',
                onChange: function (e) { updateField('name', e.target.value) },
              })
            ),
            h(
              'label',
              { className: 'pk-field' },
              h('span', { className: 'pk-label' }, '类型'),
              h(
                'select',
                {
                  className: 'pk-select',
                  value: form.type,
                  onChange: function (e) { updateField('type', e.target.value) },
                },
                h('option', { value: 'term' }, 'term（术语）'),
                h('option', { value: 'style' }, 'style（风格）'),
                h('option', { value: 'taboo' }, 'taboo（禁忌）')
              )
            )
          ),
          h(
            'div',
            { className: 'pk-grid-2' },
            h(
              'label',
              { className: 'pk-field' },
              h('span', { className: 'pk-label' }, '分类'),
              h('input', {
                className: 'pk-input',
                type: 'text',
                value: form.category,
                placeholder: '例如：黑话 / 设定 / 写法',
                onChange: function (e) { updateField('category', e.target.value) },
              })
            ),
            h(
              'label',
              { className: 'pk-field' },
              h('span', { className: 'pk-label' }, '别名（逗号分隔）'),
              h('input', {
                className: 'pk-input',
                type: 'text',
                value: form.aliases,
                placeholder: '别名1, 别名2',
                onChange: function (e) { updateField('aliases', e.target.value) },
              })
            )
          ),
          h(
            'label',
            { className: 'pk-field' },
            h('span', { className: 'pk-label' }, '标签（逗号分隔）'),
            h('input', {
              className: 'pk-input',
              type: 'text',
              value: form.tags,
              placeholder: '标签1, 标签2',
              onChange: function (e) { updateField('tags', e.target.value) },
            })
          ),
          h(
            'label',
            { className: 'pk-field' },
            h('span', { className: 'pk-label' }, '正文 *'),
            h('textarea', {
              className: 'pk-textarea',
              rows: 4,
              value: form.content,
              placeholder: '词条释义或规则正文',
              onChange: function (e) { updateField('content', e.target.value) },
            })
          ),
          h(
            'label',
            { className: 'pk-field' },
            h('span', { className: 'pk-label' }, '例句（每行一条）'),
            h('textarea', {
              className: 'pk-textarea',
              rows: 3,
              value: form.examples,
              placeholder: '每行输入一条例句',
              onChange: function (e) { updateField('examples', e.target.value) },
            })
          ),
          h(
            'label',
            { className: 'pk-field' },
            h('span', { className: 'pk-label' }, '备注'),
            h('input', {
              className: 'pk-input',
              type: 'text',
              value: form.note,
              placeholder: '补充说明（可选）',
              onChange: function (e) { updateField('note', e.target.value) },
            })
          ),
          h(
            'div',
            { className: 'pk-form-flags' },
            h(
              'label',
              { className: 'pk-config-toggle' },
              h('input', {
                type: 'checkbox',
                checked: Boolean(form.noAutoInject),
                onChange: function (e) { updateField('noAutoInject', e.target.checked) },
              }),
              h('span', { className: 'pk-label' }, '不参与自动注入（仅手动查询）')
            ),
            canAlwaysInject
              ? h(
                  'label',
                  { className: 'pk-config-toggle' },
                  h('input', {
                    type: 'checkbox',
                    checked: Boolean(form.alwaysInject),
                    onChange: function (e) { updateField('alwaysInject', e.target.checked) },
                  }),
                  h('span', { className: 'pk-label' }, '常驻注入（每轮生效）')
                )
              : null
          ),
          h(
            'div',
            { className: 'pk-form-actions' },
            h(
              'div',
              { className: 'pk-form-actions-left' },
              !isCreate
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'pk-btn pk-btn-danger',
                      disabled: saving,
                      onClick: handleDelete,
                    },
                    confirmDelete ? '确认删除' : '删除'
                  )
                : null,
              !isCreate && confirmDelete
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'pk-btn',
                      disabled: saving,
                      onClick: function () { setConfirmDelete(false) },
                    },
                    '不删了'
                  )
                : null
            ),
            h(
              'div',
              { className: 'pk-form-actions-right' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'pk-btn',
                  disabled: saving,
                  onClick: handleCancel,
                },
                '取消'
              ),
              h(
                'button',
                {
                  type: 'submit',
                  className: 'pk-btn pk-btn-primary',
                  disabled: saving,
                },
                saving ? '保存中...' : '保存'
              )
            )
          )
        )
      }

      var hasPrev = offset > 0
      var hasNext = offset + items.length < total
      var displayTitle = (config.kbName && config.kbName.trim()) ? config.kbName.trim() : DEFAULT_KB_NAME

      return h(
        'div',
        { className: 'pk-root' },
        h(
          'div',
          { className: 'pk-header' },
          h(
            'div',
            { className: 'pk-title-wrap' },
            h('h2', { className: 'pk-title' }, displayTitle),
            h('div', { className: 'pk-stats' }, statsText)
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'pk-btn pk-btn-primary',
              onClick: handleStartCreate,
            },
            '+ 新建'
          )
        ),
        h(
          'div',
          { className: 'pk-config' },
          h(
            'div',
            { className: 'pk-config-item' },
            h('span', { className: 'pk-label' }, '显示名'),
            h('input', {
              className: 'pk-input pk-config-name-input',
              type: 'text',
              maxLength: 40,
              value: config.kbName,
              placeholder: DEFAULT_KB_NAME,
              onChange: function (e) { handleKbNameChange(e.target.value) },
            })
          ),
          h(
            'div',
            { className: 'pk-config-item' },
            h(
              'label',
              { className: 'pk-config-toggle' },
              h('input', {
                type: 'checkbox',
                checked: Boolean(config.autoInject),
                onChange: function (e) { handleToggleConfig('autoInject', e.target.checked) },
              }),
              h('span', null, '自动注入')
            )
          ),
          h(
            'div',
            { className: 'pk-config-item pk-config-slider-wrap' },
            h('span', { className: 'pk-label' }, '注入强度'),
            h('input', {
              className: 'pk-config-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: config.injectStrength,
              disabled: !config.autoInject,
              onChange: function (e) { handleStrengthChange(e.target.value) },
            }),
            h(
              'span',
              { className: 'pk-config-strength' },
              String(config.injectStrength),
              h('span', { className: 'pk-config-tier' }, getStrengthTier(config.injectStrength))
            )
          ),
          h(
            'div',
            { className: 'pk-config-item' },
            h(
              'label',
              { className: 'pk-config-toggle' },
              h('input', {
                type: 'checkbox',
                checked: Boolean(config.yellowMode),
                onChange: function (e) { handleToggleConfig('yellowMode', e.target.checked) },
              }),
              h('span', null, '情色模式')
            ),
            h('span', { className: 'pk-config-hint' }, '允许工具查询私人区。工具结果可能发送给当前模型。')
          ),
          h('div', { className: 'pk-config-item' },
            h('label', { className: 'pk-config-toggle' },
              h('input', { type: 'checkbox', disabled: !config.yellowMode || !config.autoInject,
                checked: Boolean(config.yellowAutoInject),
                onChange: function (e) { handleToggleConfig('yellowAutoInject', e.target.checked) } }),
              h('span', null, '私人区自动注入')),
            h('span', { className: 'pk-config-hint' }, '默认关闭。开启后，命中内容可能随请求发送给当前及切换后的模型。')
          )
        ),
        h(
          'div',
          { className: 'pk-toolbar' },
          h(
            'div',
            { className: 'pk-tabs' },
            h(
              'button',
              {
                type: 'button',
                className: 'pk-tab' + (zone === 'normal' ? ' pk-tab-active' : ''),
                onClick: function () { handleSwitchZone('normal') },
              },
              '正常区'
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'pk-tab' + (zone === 'yellow' ? ' pk-tab-active-yellow' : ''),
                onClick: function () { handleSwitchZone('yellow') },
              },
              '黄色区'
            )
          ),
          h(
            'div',
            { className: 'pk-search-wrap' },
            h('input', {
              className: 'pk-input',
              type: 'search',
              value: query,
              placeholder: '搜索名称 / 别名 / 标签 / 正文...',
              onChange: function (e) { setQuery(e.target.value) },
            })
          )
        ),
        h(
          'div',
          { className: 'pk-subtabs' },
          TYPE_TABS.map(function (tab) {
            var isActive = activeType === tab.key
            var count = tab.key === 'all'
              ? currentZoneTotal
              : (typeof currentTypeCounts[tab.key] === 'number' ? currentTypeCounts[tab.key] : 0)
            return h(
              'button',
              {
                key: tab.key,
                type: 'button',
                className: 'pk-subtab' + (isActive ? ' pk-subtab-active' : ''),
                onClick: function () { handleSwitchType(tab.key) },
              },
              tab.label,
              h('span', { className: 'pk-subtab-count' }, String(count))
            )
          })
        ),
        notice !== null
          ? h(
              'div',
              {
                className: 'pk-notice ' + (notice.kind === 'ok' ? 'pk-notice-ok' : 'pk-notice-err'),
              },
              notice.text
            )
          : null,
        mode === 'create'
          ? h(
              'div',
              { className: 'pk-create-box' },
              h(
                'div',
                { className: 'pk-create-head' },
                '新建词条（' + (zone === 'yellow' ? '黄色区' : '正常区') + '）'
              ),
              renderForm(true)
            )
          : null,
        loading
          ? h('div', { className: 'pk-empty' }, '加载中...')
          : items.length === 0
            ? h(
                'div',
                { className: 'pk-empty' },
                debouncedQuery ? '没有匹配的词条' : '当前分区暂无词条'
              )
            : h(
                'div',
                { className: 'pk-list' },
                items.map(function (entry) {
                  var entryZone = entry.zone || zone
                  var key = entryZone + '::' + entry.name
                  var isExpanded = mode === 'edit' && expandedKey === key
                  return h(
                    'div',
                    {
                      key: entry.id || key,
                      className: 'pk-item' + (isExpanded ? ' pk-item-expanded' : ''),
                    },
                    h(
                      'div',
                      {
                        className: 'pk-item-row',
                        onClick: function () { handleToggleEntry(entry) },
                      },
                      h(
                        'div',
                        { className: 'pk-item-main' },
                        h('span', { className: 'pk-item-name' }, entry.name || '（未命名）'),
                        entry.category
                          ? h('span', { className: 'pk-item-cat' }, entry.category)
                          : null,
                        h('span', { className: getBadgeClass(entry.type) }, entry.type || 'term'),
                        entry.alwaysInject
                          ? h('span', { className: 'pk-badge pk-badge-flag' }, '常驻')
                          : null,
                        entry.noAutoInject
                          ? h('span', { className: 'pk-badge pk-badge-flag' }, '静默')
                          : null
                      ),
                      h('span', { className: 'pk-caret' }, isExpanded ? '收起' : '编辑')
                    ),
                    isExpanded ? renderForm(false) : null
                  )
                })
              ),
        total > PAGE_LIMIT
          ? h(
              'div',
              { className: 'pk-pager' },
              h(
                'span',
                null,
                '显示 ' + (offset + 1) + '–' + (offset + items.length) + ' / 共 ' + total + ' 条'
              ),
              h(
                'div',
                { className: 'pk-pager-btns' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'pk-btn',
                    disabled: !hasPrev || loading,
                    onClick: function () { setOffset(Math.max(0, offset - PAGE_LIMIT)) },
                  },
                  '上一页'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'pk-btn',
                    disabled: !hasNext || loading,
                    onClick: function () { setOffset(offset + PAGE_LIMIT) },
                  },
                  '下一页'
                )
              )
            )
          : null
      )
    }

    function apply(ctx) {
      ctx.effect(function () {
        var id = 'dsh-private-kb-styles'
        if (document.getElementById(id) === null) {
          var style = document.createElement('style')
          style.id = id
          style.textContent = CSS
          document.head.appendChild(style)
        }
        return function () {
          var el = document.getElementById(id)
          if (el !== null && el.parentNode !== null) el.parentNode.removeChild(el)
        }
      }, 'dsh-private-kb: styles')

      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register({
          name: 'settings.section',
          id: 'private-kb',
          order: 50,
          label: function () { return DEFAULT_KB_NAME },
        }, function (props) {
          return h(Section, props !== null && props !== undefined ? props : {})
        })
      })
    }

    var module = { exports: {} }
    module.exports = { name: 'private-kb', inject: ['slots'], apply: apply }
    return module.exports
  },
})
