package com.aangan.service;

import com.aangan.dao.DataRepository;
import com.aangan.model.Notice;
import java.util.List;

public class NoticeServiceImpl implements NoticeService {
    private final DataRepository repository;

    public NoticeServiceImpl() {
        this.repository = DataRepository.getInstance();
    }

    @Override
    public String getServiceName() {
        return "AanganNoticeService";
    }

    @Override
    public boolean isHealthy() {
        return true;
    }

    @Override
    public List<Notice> getAllNotices() {
        return repository.getAllNotices();
    }

    @Override
    public Notice publishNotice(Notice notice) {
        return repository.saveNotice(notice);
    }

    @Override
    public boolean deleteNotice(int id) {
        return repository.deleteNotice(id);
    }
}
